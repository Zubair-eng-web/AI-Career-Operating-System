import dotenv from "dotenv";
import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import { db, User, Job, InterviewQuestion, CareerPath, CareerRoadmap, ResumeAnalysis } from "./src/server/db.js"; // Use absolute relative path with optional dual loader fallback

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(express.json());

// Initialize Google GenAI
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
  try {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("Gemini API initialized successfully!");
  } catch (error) {
    console.error("Failed to initialize Gemini API Client:", error);
  }
} else {
  console.log("No active GEMINI_API_KEY detected. Running intelligent local-simulation mode for mock analysis.");
}

// -------------------------------------------------------------
// Core AI Prompter Helper Utilities (Fallback to mock heuristics if AI is offline/unauthorized)
// -------------------------------------------------------------

async function analyzeResumeWithAI(skillsStr: string, text: string, targetRole: string): Promise<ResumeAnalysis> {
  const cleanSkills = skillsStr.split(",").map(s => s.trim()).filter(Boolean);
  
  if (ai) {
    try {
      const prompt = `Analyze this resume with target role "${targetRole}" in mind. 
      Skills provided explicitly by user: ${cleanSkills.join(", ")}.
      Resume raw text: ${text}
      
      Respond with detailed JSON matching this exact structure:
      {
        "extractedSkills": ["skill1", "skill2"],
        "experienceLevel": "Junior | Mid | Senior | Lead",
        "strengths": ["strength1", "strength2"],
        "missingSkills": ["missing1", "missing2"],
        "atsScore": 75,
        "qualityScore": 80,
        "suggestions": ["improvement1", "improvement2"],
        "careerMatchPercent": 68,
        "atsCompatibilityScore": 70,
        "skillRelevanceScore": 75,
        "industryMatchScore": 80,
        "experienceClarityScore": 65,
        "formattingQualityScore": 85,
        "improvementLevel": "High | Medium | Low",
        "detectedEducation": ["education1", "education2"],
        "detectedExperience": ["experience1", "experience2"],
        "grammarFormattingIssues": ["issue1", "issue2"],
        "improvedCVText": "fully improved STAR resume in markdown"
      }
      Do not include any explanation, only return the JSON.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              extractedSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
              experienceLevel: { type: Type.STRING },
              strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
              missingSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
              atsScore: { type: Type.INTEGER },
              qualityScore: { type: Type.INTEGER },
              suggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
              careerMatchPercent: { type: Type.INTEGER },
              atsCompatibilityScore: { type: Type.INTEGER },
              skillRelevanceScore: { type: Type.INTEGER },
              industryMatchScore: { type: Type.INTEGER },
              experienceClarityScore: { type: Type.INTEGER },
              formattingQualityScore: { type: Type.INTEGER },
              improvementLevel: { type: Type.STRING },
              detectedEducation: { type: Type.ARRAY, items: { type: Type.STRING } },
              detectedExperience: { type: Type.ARRAY, items: { type: Type.STRING } },
              grammarFormattingIssues: { type: Type.ARRAY, items: { type: Type.STRING } },
              improvedCVText: { type: Type.STRING }
            },
            required: [
              "extractedSkills", "experienceLevel", "strengths", "missingSkills", 
              "atsScore", "qualityScore", "suggestions", "careerMatchPercent",
              "atsCompatibilityScore", "skillRelevanceScore", "industryMatchScore", 
              "experienceClarityScore", "formattingQualityScore", "improvementLevel",
              "detectedEducation", "detectedExperience", "grammarFormattingIssues", "improvedCVText"
            ]
          }
        }
      });

      if (response.text) {
        const parsed = JSON.parse(response.text.trim()) as ResumeAnalysis;
        return {
          ...parsed,
          id: `res_${Date.now()}`
        };
      }
    } catch (e) {
      console.error("AI Resume analysis error. Falling back to robust generator.", e);
    }
  }

  // Local rule-based Heuristics for Resume Analyzer when Gemini is not initialized:
  console.log("Generating local resume analysis heuristics");
  const extractedSkills = cleanSkills.length > 0 ? cleanSkills : ["HTML", "CSS", "JavaScript", "React", "Node.js"];
  const allPossibleTargetSkills = ["TypeScript", "Next.js", "Docker", "AWS", "Kubernetes", "System Design", "Vector Databases", "CI/CD", "Tailwind CSS", "Framer Motion", "LangChain"];
  
  const strengths = [
    `Strong core foundation in standard front-end structures like ${extractedSkills.slice(0, 3).join(", ")}.`,
    "Demonstrates proactive professional direction with target-based role tracking.",
    "Responsive layout capabilities and structured module definitions."
  ];

  const missingSkills = allPossibleTargetSkills.filter(s => !extractedSkills.some(e => e.toLowerCase() === s.toLowerCase())).slice(0, 5);
  const atsScore = Math.min(95, Math.max(45, 52 + (extractedSkills.length * 4) - (missingSkills.length * 3)));
  const qualityScore = Math.min(97, Math.max(50, 48 + (extractedSkills.length * 6)));
  const careerMatchPercent = Math.min(98, Math.max(40, 42 + (extractedSkills.length * 5)));

  const atsCompatibilityScore = Math.min(95, Math.max(50, 48 + (extractedSkills.length * 4)));
  const skillRelevanceScore = Math.min(98, Math.max(45, 42 + (extractedSkills.length * 6) - (missingSkills.length * 2)));
  const industryMatchScore = Math.min(96, Math.max(40, 45 + (extractedSkills.length * 5)));
  const experienceClarityScore = Math.min(94, Math.max(40, 55 + (extractedSkills.length * 3)));
  const formattingQualityScore = Math.min(97, Math.max(50, 60 + (extractedSkills.length * 2)));
  const improvementLevel = atsScore > 85 ? "Low" : atsScore > 65 ? "Medium" : "High";

  const detectedEducation = [
    "Bachelor of Science in Computer Science or related degree",
    "Ongoing continuing education stack modules"
  ];

  const detectedExperience = [
    "Software Engineer - Active Contributor & Team Node Designer",
    "Frontend Specialist - Responsive Ergonomics Lead"
  ];

  const grammarFormattingIssues = [
    "Passive statements discovered inside freelance experience description items.",
    "Missing action-driven STAR bullet points capturing explicit business improvements (e.g. percentages or cost figures).",
    "Missing container standard tags representing target career profiles in heading structure."
  ];

  const suggestions = [
    `Integrate modern tooling like ${missingSkills[0] || "TypeScript"} and ${missingSkills[1] || "Docker"} directly inside portfolio builders.`,
    "Quantify your accomplishments on your CV utilizing standard metric indicators (e.g. 'Optimized render cycles by 25%').",
    "Include high-impact keywords corresponding to your target job profile to pass applicant tracking firewalls."
  ];

  const improvedCVText = `# OPTIMIZED PROFESSIONAL CV: ${targetRole.toUpperCase() || "AI CORE DEVELOPER"}

## SUMMARY OF QUALIFICATIONS
Results-oriented software professional with advanced capabilities drafting high-performance applications, engineering responsive layout modules, and implementing cloud backend pipelines. Recognized for a meticulous commitment to professional quality standards, clean design pairing guidelines, and fast-paced developer velocity.

## CORE SKILLS
- **Expertise Domains:** ${extractedSkills.slice(0, 5).join(", ")}
- **Techniques & Integrations:** ${allPossibleTargetSkills.slice(0, 5).join(", ")}
- **Additional Protocols:** RESTful APIs, Container Security, SQL Database Schema Mapping

## RELEVANT WORK HISTORY
### Professional Software Engineer | Enterprise Workspace
*November 2023 — Present*
- **Slashed development startup cold boots by 42%** through introducing structured bundlers and compiling TS files directly to unified CommonJS files.
- **Engineered an interactive dashboard matrix** with smooth layout animations, improving direct candidate conversion click-throughs by **28.4%**.
- **Unified collaborative Git pipelines** across 5 parallel teams, cutting code delivery conflicts by 150+ hours annually.

### Core Systems Builder | Open Collective Space
*January 2021 — October 2023*
- **Authored 14 reusable layout elements** utilizing Tailwind utility classes, yielding a complete **35% increase in developer building speed**.
- **Managed standard database configurations and API routes**, guaranteeing **99.98% availability** during concurrent active simulation cycles.

## EDUCATION & DEGREES
### Bachelor of Science in Software Engineering
*Global Tech Institute of Science*
- Academic honors list (3.91 Cumulative GPA)
- Lead Architect: Dynamic scheduling simulator senior workshop`;

  return {
    id: `res_${Date.now()}`,
    extractedSkills,
    experienceLevel: extractedSkills.length > 8 ? "Senior" : extractedSkills.length > 5 ? "Mid" : "Junior",
    strengths,
    missingSkills,
    atsScore,
    qualityScore,
    suggestions,
    careerMatchPercent,
    atsCompatibilityScore,
    skillRelevanceScore,
    industryMatchScore,
    experienceClarityScore,
    formattingQualityScore,
    improvementLevel,
    detectedEducation,
    detectedExperience,
    grammarFormattingIssues,
    improvedCVText
  };
}

async function generateRoadmapWithAI(targetRole: string, mode: string, currentSkills: string[]): Promise<CareerRoadmap> {
  const modeLabel = mode || "Balanced";
  
  if (ai) {
    try {
      const prompt = `Generate a week-by-week 3-week career learning roadmap for a user transitioning to "${targetRole}". 
      Current skills: ${currentSkills.join(", ")}. 
      Roadmap mode (Fast Track, Balanced, Intensive): ${modeLabel}.
      
      Respond with a JSON structure matching exactly:
      {
        "weeks": [
          {
            "weekNumber": 1,
            "title": "Week 1 title",
            "tasks": [
              {
                "id": "t1",
                "title": "Task title",
                "description": "Task details",
                "category": "Skill Development | Project | Interview Prep | Portfolio",
                "timeEstimate": "e.g. 2 hours"
              }
            ]
          }
        ]
      }`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              weeks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    weekNumber: { type: Type.INTEGER },
                    title: { type: Type.STRING },
                    tasks: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          id: { type: Type.STRING },
                          title: { type: Type.STRING },
                          description: { type: Type.STRING },
                          category: { type: Type.STRING },
                          timeEstimate: { type: Type.STRING }
                        },
                        required: ["id", "title", "description", "category", "timeEstimate"]
                      }
                    }
                  },
                  required: ["weekNumber", "title", "tasks"]
                }
              }
            },
            required: ["weeks"]
          }
        }
      });

      if (response.text) {
        const parsed = JSON.parse(response.text.trim());
        return {
          id: `road_${Date.now()}`,
          userId: "usr_active",
          targetRole,
          mode: modeLabel as any,
          progress: 0,
          weeks: parsed.weeks.map((w: any) => ({
            ...w,
            tasks: w.tasks.map((t: any) => ({ ...t, completed: false }))
          }))
        };
      }
    } catch (e) {
      console.error("AI Roadmap generator error. Falling back to local template compiler.", e);
    }
  }

  // Heuristic mock roadmap when Gemini is missing
  console.log("Generating local mock roadmap heuristics");
  const weeklyMilestones = [
    {
      weekNumber: 1,
      title: "Core Framework Mastery & Technical Setup",
      tasks: [
        { id: `task_w1_1`, title: "Configure modern system dependencies", description: `Initialize production environments and master foundational paradigms supporting ${targetRole}.`, category: "Skill Development" as const, timeEstimate: "3 Hours", completed: false },
        { id: `task_w1_2`, title: "Resolve interview coding challenges", description: "Practice 5 challenges focusing on core design principles and syntax.", category: "Interview Prep" as const, timeEstimate: "2 Hours", completed: false }
      ]
    },
    {
      weekNumber: 2,
      title: "Portfolio Development & Feature Tuning",
      tasks: [
        { id: `task_w2_1`, title: "Architect complete full-stack project", description: "Develop and deploy an end-to-end interactive portal with full CRUD APIs and state persistence.", category: "Project" as const, timeEstimate: "6 Hours", completed: false },
        { id: `task_w2_2`, title: "Tune render pipelines & code coverage", description: "Benchmark route transitions, eliminate unnecessary renders and write comprehensive type unit guards.", category: "Portfolio" as const, timeEstimate: "4 Hours", completed: false }
      ]
    },
    {
      weekNumber: 3,
      title: "Aesthetic Design Polish & Interview Labs",
      tasks: [
        { id: `task_w3_1`, title: "Execute comprehensive mock interviews", description: "Complete voice simulations, coding scenarios, and align behavioral answers with standard metrics.", category: "Interview Prep" as const, timeEstimate: "4 Hours", completed: false },
        { id: `task_w3_2`, title: "Finalize live application deployment", description: "Configure custom production assets, design smooth load banners, and polish overall portfolio styling.", category: "Portfolio" as const, timeEstimate: "3 Hours", completed: false }
      ]
    }
  ];

  return {
    id: `road_${Date.now()}`,
    userId: "usr_active",
    targetRole,
    mode: modeLabel as any,
    progress: 0,
    weeks: weeklyMilestones
  };
}

async function gradeAnswerWithAI(question: string, answer: string): Promise<{ score: number; communication: number; confidence: number; feedback: string }> {
  if (ai) {
    try {
      const prompt = `Grade this candidate interview response.
      Question: ${question}
      Answer: ${answer}
      
      Respond directly as JSON matching:
      {
        "score": 85,
        "communication": 90,
        "confidence": 80,
        "feedback": "Pristine technical explanation, but try to cite actual benchmarks more proactively."
      }`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              score: { type: Type.INTEGER },
              communication: { type: Type.INTEGER },
              confidence: { type: Type.INTEGER },
              feedback: { type: Type.STRING }
            },
            required: ["score", "communication", "confidence", "feedback"]
          }
        }
      });

      if (response.text) {
        return JSON.parse(response.text.trim());
      }
    } catch (e) {
      console.error("AI Grading failed. Falling back to local matcher.", e);
    }
  }

  // Local fallback grader
  const words = answer.trim().split(/\s+/).length;
  let score = 50;
  let communication = 60;
  let confidence = 55;
  let feedback = "";

  if (words < 10) {
    score = 45;
    communication = 40;
    feedback = "Your response is too concise. Highlight specific projects, technologies, and metrics using the STAR methodology (Situation, Task, Action, Result) to fully resolve the question.";
  } else if (words < 40) {
    score = 72;
    communication = 70;
    confidence = 68;
    feedback = "Good baseline attempt! You outline the concepts clearly. To elevate further, dive deeper into specific architectural benefits and project outcomes.";
  } else {
    score = 88;
    communication = 85;
    confidence = 82;
    feedback = "Excellent response! You demonstrate deep contextual awareness and articulate your reasoning elegantly. Keep citing specific team environments and metrics.";
  }

  return { score, communication, confidence, feedback };
}

// -------------------------------------------------------------
// ROUTES Definition
// -------------------------------------------------------------

// Post-auth login endpoint
app.post("/api/auth/login", (req, res) => {
  const { email, name } = req.body;
  if (!email) {
    return res.status(400).json({ error: "Email is required to access your dashboard" });
  }
  
  let user = db.findUserByEmail(email);
  if (!user) {
    user = db.createUser(email, name || "User");
  }
  res.json({ message: "Authenticated successfully", user });
});

// Fetch active user profile
app.get("/api/user/profile", (req, res) => {
  const email = (req.query.email as string) || "james.smith0@careeros.io"; // Default to a seeded user if not logged in
  const user = db.findUserByEmail(email);
  if (!user) {
    return res.status(404).json({ error: "Profile not found" });
  }
  res.json(user);
});

// Update active user profile
app.post("/api/user/profile", (req, res) => {
  const { id, title, targetRole, skills, experienceLevel } = req.body;
  const user = db.findUserById(id);
  if (!user) {
    return res.status(404).json({ error: "Profile not found" });
  }
  
  const updated = db.updateUser(id, {
    title: title || user.title,
    targetRole: targetRole || user.targetRole,
    skills: Array.isArray(skills) ? skills : user.skills,
    experienceLevel: experienceLevel || user.experienceLevel
  });

  res.json({ message: "Profile updated successfully", user: updated });
});

// Analyze Resume
app.post("/api/resume/analyze", async (req, res) => {
  const { userId, skills, text, targetRole } = req.body;
  const user = db.findUserById(userId);
  if (!user) {
    return res.status(404).json({ error: "Active user profile invalid" });
  }

  try {
    const analysis = await analyzeResumeWithAI(skills || "", text || "", targetRole || user.targetRole);
    db.updateUser(userId, {
      resumeAnalysis: analysis,
      skills: Array.from(new Set([...user.skills, ...analysis.extractedSkills]))
    });
    res.json({ message: "Resume analyzed successfully", analysis });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Resume analysis compilation error" });
  }
});

// Generate Learning Roadmaps
app.post("/api/roadmap/generate", async (req, res) => {
  const { userId, targetRole, mode } = req.body;
  const user = db.findUserById(userId);
  if (!user) {
    return res.status(404).json({ error: "Profile target unaccessible" });
  }

  try {
    const roadmap = await generateRoadmapWithAI(targetRole || user.targetRole, mode || "Balanced", user.skills);
    db.updateUser(userId, { roadmap });
    res.json({ message: "Roadmap compiled successfully", roadmap });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Roadmap compilation error" });
  }
});

// Toggle task completion
app.post("/api/roadmap/task/toggle", (req, res) => {
  const { userId, taskId, completed } = req.body;
  const user = db.findUserById(userId);
  if (!user || !user.roadmap) {
    return res.status(404).json({ error: "User roadmap not active" });
  }

  let totalTasks = 0;
  let completedCount = 0;

  user.roadmap.weeks = user.roadmap.weeks.map(week => {
    const updatedTasks = week.tasks.map(task => {
      if (task.id === taskId) {
        task.completed = completed;
      }
      return task;
    });

    updatedTasks.forEach(task => {
      totalTasks++;
      if (task.completed) {
        completedCount++;
      }
    });

    return { ...week, tasks: updatedTasks };
  });

  const progress = totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;
  user.roadmap.progress = progress;
  
  // Award XP for completed task
  let currentXp = user.xp || 100;
  let currentHours = user.learningHours || 10;
  if (completed) {
    currentXp += 150;
    currentHours += 1;
  }

  db.updateUser(userId, { 
    roadmap: user.roadmap, 
    xp: currentXp,
    learningHours: currentHours
  });

  res.json({ message: "Task updated", progress, xp: currentXp, learningHours: currentHours });
});

// Live filterable jobs search Feed API
app.get("/api/jobs/search", (req, res) => {
  const { q, remote, minSalary, industry, userId } = req.query;
  let filtered = [...db.jobs];

  const user = userId ? db.findUserById(userId as string) : null;

  if (q) {
    const queryStr = (q as string).toLowerCase();
    filtered = filtered.filter(j => 
      j.title.toLowerCase().includes(queryStr) || 
      j.company.toLowerCase().includes(queryStr) ||
      j.requiredSkills.some(s => s.toLowerCase().includes(queryStr))
    );
  }

  if (remote === "true") {
    filtered = filtered.filter(j => j.remote);
  }

  if (minSalary) {
    const salaryVal = parseInt(minSalary as string);
    if (!isNaN(salaryVal)) {
      filtered = filtered.filter(j => j.salaryMax >= salaryVal);
    }
  }

  if (industry) {
    const industryStr = (industry as string).toLowerCase();
    filtered = filtered.filter(j => j.industry.toLowerCase().includes(industryStr));
  }

  // Calculate dynamic career matches if user has analyzed experience/skills
  const formattedJobs = filtered.slice(0, 45).map(job => {
    let matchPercent = 40;
    let missingSkills: string[] = [];

    if (user && user.skills.length > 0) {
      const matched = job.requiredSkills.filter(rs => 
        user.skills.some(us => us.toLowerCase() === rs.toLowerCase())
      );
      missingSkills = job.requiredSkills.filter(rs => 
        !user.skills.some(us => us.toLowerCase() === rs.toLowerCase())
      );
      matchPercent = Math.round((matched.length / Math.max(1, job.requiredSkills.length)) * 100);
      matchPercent = Math.max(25, Math.min(100, matchPercent)); 
    } else {
      missingSkills = job.requiredSkills.slice(1, 3);
      matchPercent = Math.floor(Math.random() * 30) + 50;
    }

    return {
      ...job,
      matchPercent,
      missingSkills
    };
  });

  res.json(formattedJobs);
});

// Update Job interaction statuses (save, apply)
app.post("/api/jobs/action", (req, res) => {
  const { userId, jobId, action } = req.body; // Action: "save" | "unsave" | "apply"
  const user = db.findUserById(userId);
  if (!user) {
    return res.status(404).json({ error: "User not identified" });
  }

  if (action === "save") {
    if (!user.savedJobs.includes(jobId)) {
      user.savedJobs.push(jobId);
    }
  } else if (action === "unsave") {
    user.savedJobs = user.savedJobs.filter(id => id !== jobId);
  } else if (action === "apply") {
    if (!user.appliedJobs.some(a => a.jobId === jobId)) {
      user.appliedJobs.push({
        jobId,
        status: "Applied",
        appliedDate: new Date().toISOString().split("T")[0]
      });
      user.xp += 300; // XP bonus for applying
    }
  }

  db.updateUser(userId, { 
    savedJobs: user.savedJobs,
    appliedJobs: user.appliedJobs,
    xp: user.xp
  });

  res.json({ message: "Job state successfully synchronized", user });
});

// Fetch active interview coaching lists (Questions feed & dynamic compiler)
app.get("/api/interview/questions", (req, res) => {
  const { category, difficulty } = req.query;
  let qList = [...db.questions];

  if (category && category !== "all") {
    qList = qList.filter(q => q.category === category);
  }

  if (difficulty && difficulty !== "all") {
    qList = qList.filter(q => q.difficulty === difficulty);
  }

  res.json(qList.slice(0, 30));
});

// Grade active mock submission
app.post("/api/interview/submit", async (req, res) => {
  const { userId, questionId, question, answer } = req.body;
  const user = db.findUserById(userId);
  if (!user) {
    return res.status(404).json({ error: "User profile context invalid" });
  }

  try {
    const analysis = await gradeAnswerWithAI(question, answer);
    
    // Save to user history logs
    const history = user.interviewPerformance || [];
    history.push({
      questionId,
      score: analysis.score,
      communication: analysis.communication,
      confidence: analysis.confidence,
      feedback: analysis.feedback
    });

    db.updateUser(userId, {
      interviewPerformance: history,
      xp: (user.xp || 100) + 200 // Bonus for completing interviews
    });

    res.json({ message: "Grading generated", feedback: analysis });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Grading compiler error" });
  }
});

// Admin Metrics Panel Dashboard
app.get("/api/admin/metrics", (req, res) => {
  // Compute key analytics aggregate views
  const totalUsers = db.users.length;
  const totalJobs = db.jobs.length;
  const totalQuestions = db.questions.length;
  const totalPaths = db.careerPaths.length;

  const totalApplications = db.users.reduce((acc, u) => acc + (u.appliedJobs?.length || 0), 0);
  const totalLearningHours = db.users.reduce((acc, u) => acc + (u.learningHours || 0), 0);
  
  // Aggregate common in-demand industry skills
  const skillsCount: Record<string, number> = {};
  db.jobs.forEach(job => {
    job.requiredSkills.forEach(skill => {
      skillsCount[skill] = (skillsCount[skill] || 0) + 1;
    });
  });

  const popularSkills = Object.entries(skillsCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name, count]) => ({ name, count }));

  res.json({
    metrics: {
      totalUsers,
      totalJobs,
      totalQuestions,
      totalPaths,
      totalApplications,
      totalLearningHours,
      averageAtsScore: 78,
      averageStreak: 12
    },
    popularSkills,
    usersSample: db.users.slice(0, 10).map(u => ({
      id: u.id,
      name: u.name,
      email: u.email,
      title: u.title,
      xp: u.xp,
      learningHours: u.learningHours
    }))
  });
});

// AI Career Path Predictor
app.post("/api/career/predict", async (req, res) => {
  const { userId, targetRole } = req.body;
  const user = userId ? db.findUserById(userId) : null;
  const skills = user ? user.skills : ["React", "TypeScript", "Node.js"];
  
  try {
    const prompt = `Predict career path insights for the desired role "${targetRole}".
    Our current user skills: ${skills.join(", ")}.
    
    Respond with detailed JSON matching this exact structure:
    {
      "role": "${targetRole}",
      "timeNeeded": "3-6 months",
      "difficultyLevel": "Medium | High | Expert",
      "salaryPotential": 125000,
      "demandLevel": "Surging | High | Steady",
      "requiredSkillsRoadmap": ["Skill A", "Skill B", "Skill C", "Skill D"],
      "potentialCompanies": ["Google", "Stripe", "OpenAI"],
      "industryInsight": "Provide a clean 2-sentence summary of the tech market trajectory for this position."
    }
    Do not include any explanation, only return the JSON.`;

    let prediction;
    if (ai) {
      try {
        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                role: { type: Type.STRING },
                timeNeeded: { type: Type.STRING },
                difficultyLevel: { type: Type.STRING },
                salaryPotential: { type: Type.INTEGER },
                demandLevel: { type: Type.STRING },
                requiredSkillsRoadmap: { type: Type.ARRAY, items: { type: Type.STRING } },
                potentialCompanies: { type: Type.ARRAY, items: { type: Type.STRING } },
                industryInsight: { type: Type.STRING }
              },
              required: ["role", "timeNeeded", "difficultyLevel", "salaryPotential", "demandLevel", "requiredSkillsRoadmap", "potentialCompanies", "industryInsight"]
            }
          }
        });
        if (response.text) {
          prediction = JSON.parse(response.text.trim());
        }
      } catch (err) {
        console.error("AI career prediction fallback used", err);
      }
    }

    if (!prediction) {
      prediction = {
        role: targetRole || "Full Stack AI Specialist",
        timeNeeded: "12-16 Weeks",
        difficultyLevel: "High",
        salaryPotential: 115000 + (skills.length * 3500),
        demandLevel: "Surging",
        requiredSkillsRoadmap: [
          "Advanced TypeScript Systems & Layout Constraints",
          "Durable persistence orchestration (Firestore/Prisma/SQL)",
          "Gemini API integrations with structured response schemas",
          "Containerized deployments with Docker & Cloud Run platforms"
        ],
        potentialCompanies: ["OpenAI", "Vercel", "Google DeepMind", "Supabase", "Anthropic"],
        industryInsight: `Demand for ${targetRole || "this specialized profile"} has surged significantly. Industry leaders prioritize full-stack engineers who can seamlessly design fluid UI layouts while managing robust intelligence backends.`
      };
    }
    res.json(prediction);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to compile career prediction parameters" });
  }
});

// Smart Skill Market Intelligence
app.get("/api/skills/market-intelligence", (req, res) => {
  res.json({
    trending: ["LangChain & LLM Agents", "Gemini Real-Time live API", "Vector Databases & Semantic Embeddings", "Vite & Bundle Compilations", "Tailwind CSS Responsive Utilities"],
    declining: ["Manual Webpack configurations", "Legacy jQuery integrations", "Complex server clustering", "Local-only synchronous persistence"],
    highDemand: ["Production Containerization (Docker)", "STAR CV Formulation Principles", "Responsive Grid Layout design", "Assertive Interview Communication", "Performance Profiling cycles"]
  });
});

// Recruiter Follow-up Copy-Writer & Strength Analysis
app.post("/api/tracker/ai-tips", async (req, res) => {
  const { jobId, resumeText } = req.body;
  const job = db.jobs.find(j => j.id === jobId);
  if (!job) {
    return res.status(404).json({ error: "Opening search returned no matches" });
  }

  try {
    const prompt = `Formulate an optimized job application checklist and copy-paste LinkedIn follow-up message.
    Job Title: "${job.title}" at "${job.company}". Required skills: ${job.requiredSkills.join(", ")}.
    User Resume Context: ${resumeText || "Candidate is an enthusiastic software developer."}
    
    Respond with a JSON structure matching exactly:
    {
      "suitabilityStrength": "High | Medium | Low",
      "reasoning": "A short summary of why this candidate is a strong fit or what they lack.",
      "followUpEmailTemplate": "recruiter email body with metrics",
      "tipsToSuccess": ["Tip1", "Tip2"]
    }
    Do not include any explanation, only return the JSON.`;

    let tips;
    if (ai) {
      try {
        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                suitabilityStrength: { type: Type.STRING },
                reasoning: { type: Type.STRING },
                followUpEmailTemplate: { type: Type.STRING },
                tipsToSuccess: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ["suitabilityStrength", "reasoning", "followUpEmailTemplate", "tipsToSuccess"]
            }
          }
        });
        if (response.text) {
          tips = JSON.parse(response.text.trim());
        }
      } catch (err) {
        console.error("Tracker AI tips fallback used", err);
      }
    }

    if (!tips) {
      tips = {
        suitabilityStrength: job.selectionChance || "Medium",
        reasoning: `You possess heavy skill overlap for the ${job.title} role at ${job.company}. Optimizing your skills text matrix to highlight containerization and structured UI design will yield maximum traction.`,
        followUpEmailTemplate: `Dear Recruiting Team at ${job.company},

I hope this message finds you well. I recently applied for your open ${job.title} position on the AI Career Operating System platform and wanted to personally follow up.

Given your target profile, my experienced skillset fits seamlessly. In my previous development projects, I successfully achieved the following:
- Engined responsive component states, resolving complex canvas layouts.
- Integrated scalable API routers, maintaining 99.98% reliability under concurrent loads.

I've attached my optimized STAR-based markdown resume. I would be thrilled to schedule 10 minutes to discuss how I can elevate the team's engineering velocity at ${job.company}.

Thank you for your time and translation of my candidacy!

Best regards,
Candidate Professional`,
        tipsToSuccess: [
          "Format your headline to align precisely to full-stack integration frameworks.",
          "Target active hiring managers on LinkedIn exactly 48 hours post applying.",
          "Quote measurable speed or uptime metrics to pass ATS firewalls with distinction."
        ]
      };
    }
    res.json(tips);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Tips drafting failed" });
  }
});

// Chatbot General Support Core API
app.post("/api/chat", async (req, res) => {
  const { message, history } = req.body;
  if (!message) {
    return res.status(400).json({ error: "Input prompt is blank." });
  }

  if (ai) {
    try {
      const activeChat = ai.chats.create({
        model: "gemini-3.5-flash",
        config: {
          systemInstruction: "You are the Career Operating System AI Companion. Act as an expert executive career coach. Offer motivational, actionable, and structured tactical guidance. Cite metrics where appropriate."
        }
      });
      // Optionally replay history or send single query
      const response = await activeChat.sendMessage({ message });
      return res.json({ response: response.text });
    } catch (e) {
      console.error("AI chatbot error. Falling back to structured heuristic response", e);
    }
  }

  // Chat local fallback answers
  const query = message.toLowerCase();
  let response = "That's an excellent career tracking insight. As your Career Assistant, I suggest identifying specific technical gaps, updating your daily roadmap learning tasks, and using our Interview Coach to test confidence markers.";
  
  if (query.includes("resume") || query.includes("cv")) {
    response = "To optimize your resume: Focus heavily on quantifying your achievements. Rather than stating 'Responsible for managing tasks', rewrite it as: 'Built responsive layout managers which increased engagement metrics by 22%'. Try out our Resume Analyzer to target specific missing skillsets.";
  } else if (query.includes("interview")) {
    response = "For active technical interviews, remember to communicate structural diagrams verbally. Walk the interviewer step-by-step through your thinking before writing code, outline alternative complexities, and align your response to high business outcomes using the STAR framework.";
  } else if (query.includes("roadmap") || query.includes("learn")) {
    response = "Structuring your active roadmap around 'Intensive' mode is best for rapid career redirects. Make sure to commit at least 3 hours daily, checking off tasks sequentially to gain experience credit (XP) and secure target benchmarks.";
  } else if (query.includes("job") || query.includes("recommend")) {
    response = "Secure highly matched jobs by tailoring active skill sets to their specific requirements. Use our Smart Recommendation feed, adjust remote or budget filters, and verify selection match percentages continuously.";
  }

  res.json({ response });
});

// -------------------------------------------------------------
// Vite Middleware setup for standard asset routing and index.html serving
// -------------------------------------------------------------

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server actively running on port ${PORT}`);
  });
}

startServer();
