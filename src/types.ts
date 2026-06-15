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
  completedTasks: string[];
  savedJobs: string[];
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
  matchPercent?: number;
  missingSkills?: string[];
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
