import fs from "fs";
import path from "path";

// Define TypeScript interfaces for our Career Operating System database models
export interface User {
  id: string;
  email: string;
  name: string;
  title: string;
  experienceLevel: "Junior" | "Mid" | "Senior" | "Lead";
  skills: string[];
  targetRole: string;
  currentSalary?: number;
  streak: number;
  learningHours: number;
  xp: number;
  completedTasks: string[]; // Task IDs
  savedJobs: string[]; // Job IDs
  appliedJobs: { jobId: string; status: string; appliedDate: string }[];
  interviewPerformance: {
    questionId: string;
    score: number;
    communication: number;
    confidence: number;
    feedback: string;
  }[];
  roadmap?: CareerRoadmap;
  resumeAnalysis?: ResumeAnalysis;
}

export interface Job {
  id: string;
  title: string;
  company: string;
  logo: string;
  location: string;
  type: "Full-time" | "Part-time" | "Contract" | "Internship";
  remote: boolean;
  salaryMin: number;
  salaryMax: number;
  description: string;
  requiredSkills: string[];
  industry: string;
  postedAt: string;
  selectionChance: "High" | "Medium" | "Low";
}

export interface InterviewQuestion {
  id: string;
  category: "mock" | "coding" | "behavioral" | "hr" | "system-design";
  difficulty: "Easy" | "Medium" | "Hard";
  question: string;
  sampleAnswer: string;
  tips: string[];
}

export interface CareerPath {
  id: string;
  title: string;
  category: string;
  averageSalary: number;
  demandLevel: "High" | "Medium" | "Surging";
  skillsRequired: string[];
  description: string;
  milestones: string[];
}

export interface CareerRoadmap {
  id: string;
  userId: string;
  targetRole: string;
  mode: "Fast Track" | "Balanced" | "Intensive";
  progress: number;
  weeks: {
    weekNumber: number;
    title: string;
    tasks: {
      id: string;
      title: string;
      description: string;
      category: "Skill Development" | "Project" | "Interview Prep" | "Portfolio";
      timeEstimate: string;
      completed: boolean;
    }[];
  }[];
}

export interface ResumeAnalysis {
  id: string;
  extractedSkills: string[];
  experienceLevel: string;
  strengths: string[];
  missingSkills: string[];
  atsScore: number;
  qualityScore: number;
  suggestions: string[];
  careerMatchPercent: number;
  atsCompatibilityScore?: number;
  skillRelevanceScore?: number;
  industryMatchScore?: number;
  experienceClarityScore?: number;
  formattingQualityScore?: number;
  improvementLevel?: "High" | "Medium" | "Low";
  detectedEducation?: string[];
  detectedExperience?: string[];
  grammarFormattingIssues?: string[];
  improvedCVText?: string;
}

const DB_FILE = path.join(process.cwd(), "src/server/db.json");

class Database {
  users: User[] = [];
  jobs: Job[] = [];
  questions: InterviewQuestion[] = [];
  careerPaths: CareerPath[] = [];

  constructor() {
    this.loadOrCreate();
  }

  loadOrCreate() {
    try {
      if (fs.existsSync(DB_FILE)) {
        const data = JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));
        this.users = data.users || [];
        this.jobs = data.jobs || [];
        this.questions = data.questions || [];
        this.careerPaths = data.careerPaths || [];
        console.log(`Database loaded: ${this.users.length} Users, ${this.jobs.length} Jobs, ${this.questions.length} Questions, ${this.careerPaths.length} Paths.`);
      } else {
        this.seedAll();
        this.save();
      }
    } catch (e) {
      console.error("Database seed loading failed, seeding in-memory instead", e);
      this.seedAll();
    }
  }

  save() {
    try {
      const dir = path.dirname(DB_FILE);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(DB_FILE, JSON.stringify({
        users: this.users,
        jobs: this.jobs,
        questions: this.questions,
        careerPaths: this.careerPaths
      }, null, 2), "utf-8");
    } catch (e) {
      console.error("Failed to save database to disk", e);
    }
  }

  private seedAll() {
    console.log("Seeding Database...");
    this.seedUsers();
    this.seedJobs();
    this.seedQuestions();
    this.seedCareerPaths();
    console.log("Database successfully seeded.");
  }

  private seedUsers() {
    const firstNames = ["James", "Mary", "John", "Patricia", "Robert", "Jennifer", "Michael", "Linda", "William", "Elizabeth", "David", "Barbara", "Richard", "Susan", "Joseph", "Jessica", "Thomas", "Sarah", "Charles", "Karen"];
    const lastNames = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez", "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson", "Thomas", "Taylor", "Moore", "Jackson", "Martin"];
    const techRoles = ["Full Stack AI Engineer", "Senior Frontend Engineer", "Product Manager", "Data Scientist", "Cloud Solution Architect", "Security Specialist"];
    const techSkills = [
      ["React", "HTML", "CSS", "TypeScript", "Node.js", "Docker", "System Design", "AI Integration"],
      ["React", "Tailwind CSS", "JavaScript", "Redux", "GraphQL"],
      ["Product Strategy", "Agile Roadmap", "Competitive Analysis", "Jira", "User Research"],
      ["Python", "Pandas", "Scikit-Learn", "SQL", "TensorFlow", "NLP"],
      ["AWS", "Kubernetes", "Linux", "Terraform", "CI/CD", "Docker"],
      ["Ethical Hacking", "Cryptography", "Network Security", "React", "OWASP"]
    ];

    // Seed 100 Users
    for (let i = 0; i < 100; i++) {
      const firstName = firstNames[i % firstNames.length];
      const lastName = lastNames[Math.floor(i / 5) % lastNames.length];
      const name = `${firstName} ${lastName}`;
      const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@careeros.io`;
      
      const roleIndex = i % techRoles.length;
      const title = techRoles[roleIndex];
      const currentSkills = techSkills[roleIndex];
      
      const expLevels: ("Junior" | "Mid" | "Senior" | "Lead")[] = ["Junior", "Mid", "Senior", "Lead"];
      const experienceLevel = expLevels[i % expLevels.length];

      this.users.push({
        id: `usr_${i + 1}`,
        email,
        name,
        title,
        experienceLevel,
        skills: currentSkills,
        targetRole: techRoles[(roleIndex + 1) % techRoles.length],
        currentSalary: 60000 + (roleIndex * 15000) + (i * 450),
        streak: Math.floor(Math.random() * 25) + 1,
        learningHours: Math.floor(Math.random() * 120) + 10,
        xp: Math.floor(Math.random() * 12000) + 800,
        completedTasks: [],
        savedJobs: [],
        appliedJobs: [],
        interviewPerformance: []
      });
    }
  }

  private seedJobs() {
    const companies = [
      "Vercel", "Stripe", "Supabase", "OpenAI", "Google", "DeepMind", "Meta", "Canva", "Netlify", "Linear", 
      "Retool", "Braintrust", "Github", "Prisma", "Datadog", "Framer", "Clerk", "Slack", "Netflix", "Shopify"
    ];

    const rolesAndSkills = [
      {
        title: "Full Stack AI Engineer",
        skills: ["React", "TypeScript", "Node.js", "Gemini API", "Python", "Vector Databases", "LangChain", "Docker"],
        desc: "Build modern client interfaces paired with high-performance intelligence backend pipelines utilizing LangChain and LLM orchestrators.",
        industry: "Artificial Intelligence"
      },
      {
        title: "Senior Frontend Engineer",
        skills: ["React", "TypeScript", "Tailwind CSS", "Framer Motion", "Wasm", "Performance Tuning", "HTML5", "Next.js"],
        desc: "Design premium reactive dashboards, focus on fluid transitions, layout animations, and sub-millisecond core engine renders.",
        industry: "SaaS Dev Tools"
      },
      {
        title: "Staff Cloud Engineer",
        skills: ["Kubernetes", "Docker", "AWS", "Terraform", "Go", "Gitlab CI", "Linux", "Sysdig"],
        desc: "Scale global telemetry clusters, manage Kubernetes multi-tenant spaces, and deploy infrastructure as code reliably.",
        industry: "Cloud Infrastructure"
      },
      {
        title: "AI Product Manager",
        skills: ["User Metrics", "Product Roadmapping", "Artificial Intelligence", "Analytics", "Prisma", "Product Discovery"],
        desc: "Lead a high-octane engineering squad building beautiful LLM summarizer workflows and smart recommendation frameworks.",
        industry: "E-Commerce Tech"
      },
      {
        title: "Data Specialist / MLE",
        skills: ["Python", "TensorFlow", "Scikit-Learn", "SQL", "Pandas", "PyTorch", "HuggingFace", "Embeddings"],
        desc: "Design recommendation and search algorithms, engineer high-dimensional vectors, and optimize offline training schedules.",
        industry: "Fintech Platforms"
      }
    ];

    const types: ("Full-time" | "Part-time" | "Contract" | "Internship")[] = ["Full-time", "Part-time", "Contract", "Internship"];

    // Seed 500 Jobs
    for (let i = 0; i < 500; i++) {
      const coIndex = i % companies.length;
      const comp = companies[coIndex];
      const roleDef = rolesAndSkills[i % rolesAndSkills.length];
      
      const remote = i % 3 !== 0; // 66% remote jobs
      let titleModifier = "";
      if (i % 4 === 0) titleModifier = "Lead ";
      else if (i % 5 === 1) titleModifier = "Junior ";
      else if (i % 6 === 2) titleModifier = "Senior ";

      const title = `${titleModifier}${roleDef.title}`;
      const minSal = 70000 + (coIndex * 4000) + ((i % 10) * 5000);
      const maxSal = minSal + 30000 + ((i % 5) * 8000);

      this.jobs.push({
        id: `job_${i + 1}`,
        title,
        company: comp,
        logo: `https://images.unsplash.com/photo-1549923746-c502d488b3ea?auto=format&fit=crop&w=100&q=80`, // Reliable generic agency icon URL
        location: remote ? "Remote (Global)" : ["San Francisco, CA", "New York, NY", "Austin, TX", "London, UK", "Berlin, DE"][i % 5],
        type: types[i % types.length],
        remote,
        salaryMin: minSal,
        salaryMax: maxSal,
        description: `Join us at ${comp}! ${roleDef.desc} You will collaborate with elite contributors from across the globe to elevate industry standards in the ${roleDef.industry} field.`,
        requiredSkills: roleDef.skills,
        industry: roleDef.industry,
        postedAt: new Date(Date.now() - (i % 14) * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        selectionChance: i % 3 === 0 ? "High" : i % 3 === 1 ? "Medium" : "Low"
      });
    }
  }

  private seedQuestions() {
    const categories: ("mock" | "coding" | "behavioral" | "hr" | "system-design")[] = [
      "coding", "behavioral", "hr", "system-design", "mock"
    ];
    
    const difficulties: ("Easy" | "Medium" | "Hard")[] = ["Easy", "Medium", "Hard"];

    // Seed 200 Questions (Dynamic generator with robust entries)
    const templates = [
      {
        category: "coding",
        question: "Explain the difference between synchronous and asynchronous execution in Node.js, and describe how the event loop manages asynchronous I/O.",
        sampleAnswer: "Synchronous execution is blocking; each statement runs in order and blocks succeeding execution. Asynchronous execution is non-blocking, delegating tasks to system threads or pool and continuing executing current loop. Node's Event Loop coordinates this using microtask queues (Promise resolution), macrotasks, and libuv APIs.",
        tips: ["Highlight the Libuv call system", "Mention performance impacts on big data arrays", "Be prepared to implement code snippets"]
      },
      {
        category: "behavioral",
        question: "Describe a situation where you had a significant dispute with a manager or fellow engineer. How did you resolve it?",
        sampleAnswer: "I focused strictly on collaborative outcomes and technical merits. During a technical design debate regarding React state patterns vs custom routers, I built a quick isolated benchmark proof-of-concept. This demonstrated specific benefits of context encapsulation without emotional overhead, leading to consensus.",
        tips: ["Use the STAR method", "Highlight collaborative active listening", "Focus purely on business outcomes"]
      },
      {
        category: "hr",
        question: "Why should we hire you for this career accelerant role, and, where do you see your contribution in five years?",
        sampleAnswer: "I bring a self-driven pursuit of AI integration combined with production-ready software craft. Over the next five years, I intend to transition from robust pipeline execution to designing systems that empower developers using cutting-edge autonomous agents.",
        tips: ["Connect current achievements to future growth", "Show passion about target company domains", "Stay confident and energetic"]
      },
      {
        category: "system-design",
        question: "How would you design a highly persistent, multi-region distributed system that analyzes 10,000 resumes concurrently?",
        sampleAnswer: "I would use an event-driven serverless architecture. Uploads store directly to an S3/Cloud Storage space with fine-grained access. Under the hood, an event is emitted onto a queuing protocol (SQS/RabbitMQ). An auto-scaling consumer worker pool pulls logs, evaluates skill tags via LLM instances, and indexes vectors into a multi-region cluster (Pinecone/PostgreSQL).",
        tips: ["Address failure queues and retries", "Mention cost optimization boundaries for LLM token budgets", "Discuss performance and latency limits"]
      }
    ];

    for (let i = 0; i < 200; i++) {
      const template = templates[i % templates.length];
      const diff = difficulties[i % difficulties.length];
      const isCustomNum = i + 1;

      this.questions.push({
        id: `q_${isCustomNum}`,
        category: template.category as any,
        difficulty: diff,
        question: `[ID: ${isCustomNum}] ${template.question}`,
        sampleAnswer: template.sampleAnswer,
        tips: [...template.tips, `Ensure to talk slowly and stay structured. Practice under mock environments.`]
      });
    }
  }

  private seedCareerPaths() {
    const roles = [
      "Full Stack AI Engineer", "Senior Frontend Engineer", "Staff Cloud Architect", "AI Product Strategist",
      "Lead ML Specialist", "Ethical Security Advisor", "Data Pipeline Master", "Quantum Algorithm Advocate",
      "Developer Experience Lead", "Automation Orchestrator"
    ];

    const categories = ["Engineering", "SaaS Management", "Data & ML", "Security", "Advocacy"];

    // Seed 50 Career Paths
    for (let i = 0; i < 50; i++) {
      const baseRole = roles[i % roles.length];
      const cat = categories[i % categories.length];
      const isCustomNum = i + 1;

      this.careerPaths.push({
        id: `path_${isCustomNum}`,
        title: `${baseRole} (Tier ${Math.floor(i / roles.length) + 1})`,
        category: cat,
        averageSalary: 95000 + (i * 2800),
        demandLevel: i % 3 === 0 ? "Surging" : i % 2 === 0 ? "High" : "Medium",
        skillsRequired: ["Python", "TypeScript", "React", "AI Integration", "System Design", "Cloud Architecture"].slice(0, 3 + (i % 4)),
        description: `A systematic vertical trajectory to mastering ${baseRole}, establishing state-of-the-art architectures, leading engineering strategies, and enabling organizational scalability.`,
        milestones: [
          "Establish robust syntax and system foundations",
          "Build intermediate architectural portfolio items",
          "Lead cloud native testing and CI orchestration",
          "Evangelize best design practices in professional circles",
          "Optimize team bandwidth and model scalability"
        ]
      });
    }
  }

  // --- API HELPER CONTROLLERS ---

  findUserById(id: string): User | undefined {
    return this.users.find(u => u.id === id);
  }

  findUserByEmail(email: string): User | undefined {
    const emailLower = email.toLowerCase();
    return this.users.find(u => u.email.toLowerCase() === emailLower);
  }

  createUser(email: string, name: string): User {
    const existing = this.findUserByEmail(email);
    if (existing) return existing;

    const newUser: User = {
      id: `usr_${this.users.length + 1}`,
      email: email.toLowerCase(),
      name,
      title: "Full Stack AI Engineer",
      experienceLevel: "Junior",
      skills: ["React", "HTML", "CSS", "TypeScript"],
      targetRole: "Full Stack AI Engineer",
      streak: 1,
      learningHours: 0,
      xp: 100,
      completedTasks: [],
      savedJobs: [],
      appliedJobs: [],
      interviewPerformance: []
    };

    this.users.push(newUser);
    this.save();
    return newUser;
  }

  updateUser(id: string, updates: Partial<User>): User | undefined {
    const userIndex = this.users.findIndex(u => u.id === id);
    if (userIndex === -1) return undefined;

    this.users[userIndex] = { ...this.users[userIndex], ...updates };
    this.save();
    return this.users[userIndex];
  }
}

export const db = new Database();
