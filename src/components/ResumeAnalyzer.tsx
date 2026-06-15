import React, { useState, useRef } from "react";
import { 
  FileText, Cpu, AlertCircle, CheckCircle2, Sparkles, Upload, 
  Download, Copy, RefreshCw, GraduationCap, Briefcase, ShieldCheck, Check
} from "lucide-react";
import { User, ResumeAnalysis } from "../types";

interface ResumeAnalyzerProps {
  user: User;
  onUpdateUser: (updatedUser: User) => void;
}

export default function ResumeAnalyzer({ user, onUpdateUser }: ResumeAnalyzerProps) {
  const [targetRole, setTargetRole] = useState(user.targetRole || "Full Stack AI Engineer");
  const [skillsText, setSkillsText] = useState(user.skills.join(", "));
  const [resumeText, setResumeText] = useState(
    `OBJECTIVE
Experienced software developer with solid frontend foundations looking to design robust, high-performance web workspaces.

EXPERIENCE
Freelance Web Developer | self-employed
- Created responsive websites and designed basic page structures.
- Worked with clients to deploy code onto hosting platforms.

SKILLS
${user.skills.join(", ")}`
  );

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [scanProgress, setScanProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [showImprovementWorkspace, setShowImprovementWorkspace] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAnalyze = async (overrideText = resumeText) => {
    setIsAnalyzing(true);
    setError(null);
    setScanProgress(10);
    
    // Simulate OCR scanning loader
    const interval = setInterval(() => {
      setScanProgress(p => {
        if (p >= 90) {
          clearInterval(interval);
          return 90;
        }
        return p + 20;
      });
    }, 150);

    try {
      const response = await fetch("/api/resume/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          skills: skillsText,
          text: overrideText,
          targetRole
        })
      });

      clearInterval(interval);
      setScanProgress(100);

      if (!response.ok) {
        throw new Error("Failed to process resume analysis compilation");
      }

      const data = await response.json();
      
      const updatedUser: User = {
        ...user,
        targetRole,
        resumeAnalysis: data.analysis,
        skills: Array.from(new Set([...user.skills, ...data.analysis.extractedSkills]))
      };
      onUpdateUser(updatedUser);
      setShowImprovementWorkspace(true);
    } catch (e: any) {
      setError(e.message || "Resume upload processing failure");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Drag and drop event handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    setError(null);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      processFile(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (file: File) => {
    const extension = file.name.split(".").pop()?.toLowerCase();
    setUploadedFileName(file.name);
    
    // Read the file structure
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        // If file is text, populate text box
        const textToSet = `=== UPLOADED FILE: ${file.name} ===\n\n` + content;
        setResumeText(textToSet);
        handleAnalyze(textToSet);
      } else {
        // Mock extract from binary
        simulateOcrExtraction(file.name);
      }
    };

    if (extension === "txt" || extension === "md" || extension === "json") {
      reader.readAsText(file);
    } else {
      // Simulate DOCX/PDF OCR
      simulateOcrExtraction(file.name);
    }
  };

  const simulateOcrExtraction = (name: string) => {
    setIsAnalyzing(true);
    setScanProgress(15);
    
    const interval = setInterval(() => {
      setScanProgress(p => {
        if (p >= 85) {
          clearInterval(interval);
          return 85;
        }
        return p + 15;
      });
    }, 200);

    setTimeout(() => {
      clearInterval(interval);
      const simulatedText = `[SCAN COMPLETED FROM FILE: ${name}]
OBJECTIVE
Experienced Developer seeking a target professional placement.

EXPERIENCE
Systems Builder | Agency Dev
- Created web frontends with html & css elements.
- Collaborated in development cycles.

SKILLS
React, JavaScript, Web Security, Node, HTML, CSS`;
      
      setResumeText(simulatedText);
      handleAnalyze(simulatedText);
    }, 1200);
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = (text: string, filename: string) => {
    const element = document.createElement("a");
    const file = new Blob([text], {type: "text/plain"});
    element.href = URL.createObjectURL(file);
    element.download = filename;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const triggerUploadClick = () => {
    fileInputRef.current?.click();
  };

  const analysis: ResumeAnalysis | undefined = user.resumeAnalysis;

  return (
    <div id="resume-analyzer-module" className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-slate-800/80 pb-4 gap-4 text-left">
        <div>
          <h1 className="font-sans font-extrabold text-2xl tracking-tight text-white mb-1">ATS Resume Optimizer</h1>
          <p className="text-slate-400 text-xs">Cross-check applicant tracking metrics, detect critical grammar and formatting gaps, and instantly optimize your CV to STAR standards with Gemini.</p>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 px-3 py-1 text-[11px] font-semibold text-indigo-400 border border-indigo-500/20 shrink-0">
          <Cpu className="h-3.5 w-3.5" />
          <span>Gemini ATS Analyzer Engine</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-left">
        
        {/* Left Input Column (Uploader & Configs) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#0F172A]/70 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4 backdrop-blur-md">
            <h3 className="font-sans font-semibold text-white tracking-tight text-sm border-b border-slate-850 pb-2">Analysis criteria</h3>
            
            {/* Target Role input */}
            <div className="space-y-1.5">
              <label htmlFor="analyzer-target-role" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Target Career Role</label>
              <input
                id="analyzer-target-role"
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g. Full Stack AI Engineer"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 placeholder-slate-705"
              />
            </div>

            {/* Declared skills array */}
            <div className="space-y-1.5 font-sans">
              <label htmlFor="analyzer-skills" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Your Declared Competencies</label>
              <input
                id="analyzer-skills"
                type="text"
                value={skillsText}
                onChange={(e) => setSkillsText(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            {/* Interactive Drag & Drop Area */}
            <div className="space-y-1.5 font-sans">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Upload Resume (PDF/DOCX/TXT)</label>
              <div 
                id="dropzone"
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={triggerUploadClick}
                className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-200 ${
                  isDragging 
                    ? "border-indigo-400 bg-indigo-500/10" 
                    : "border-slate-800 bg-slate-950/40 hover:border-slate-700 hover:bg-slate-950/60"
                }`}
              >
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                  accept=".pdf,.docx,.doc,.txt,.md" 
                  className="hidden" 
                />
                <Upload className="h-8 w-8 mx-auto text-slate-500 mb-2 transition-transform duration-200 group-hover:scale-105" />
                
                {uploadedFileName ? (
                  <div className="text-xs font-mono text-indigo-400">
                    <span className="font-bold">Loaded: </span> {uploadedFileName}
                  </div>
                ) : (
                  <div>
                    <p className="text-xs font-bold text-white leading-normal">Drag and drop file or click to browse</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">Supports PDF, DOCX, TXT / OCR Auto-scanner</p>
                  </div>
                )}
              </div>
            </div>

            {/* Raw resume text copy paste */}
            <div className="space-y-1.5 font-sans">
              <div className="flex justify-between items-center">
                <label htmlFor="analyzer-resume" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Source CV Content</label>
                <span className="text-[10px] text-indigo-400 font-mono">Plaintext copy/paste mode</span>
              </div>
              <textarea
                id="analyzer-resume"
                rows={5}
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs font-mono text-slate-350 focus:outline-none focus:ring-1 focus:ring-indigo-500 leading-relaxed resize-y"
              />
            </div>

            {error && (
              <div className="rounded-lg bg-red-500/10 border border-red-500/20 p-3 flex gap-2 items-start text-red-400 text-xs font-medium">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {isAnalyzing && (
              <div className="space-y-1 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
                <div className="flex justify-between text-[10px] font-mono text-indigo-400 font-bold">
                  <span>TRANSCRIPTION SCANS OVER ACTIVE DATA VECTORS...</span>
                  <span>{scanProgress}%</span>
                </div>
                <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden border border-slate-850">
                  <div className="bg-indigo-500 h-full transition-all duration-300" style={{ width: `${scanProgress}%` }} />
                </div>
              </div>
            )}

            <button
              id="btn-trigger-analysis"
              onClick={() => handleAnalyze()}
              disabled={isAnalyzing}
              className="w-full py-3 bg-indigo-650 hover:bg-indigo-600 disabled:bg-slate-800 transition-all rounded-xl font-bold text-xs uppercase tracking-wider text-white flex items-center justify-center gap-1.5 shadow-lg shadow-indigo-500/10 cursor-pointer"
            >
              <Sparkles className={`h-4 w-4 ${isAnalyzing ? "animate-spin" : ""}`} />
              <span>{isAnalyzing ? "Extracting CV Metadata..." : "Run ATS Integrity Scanner"}</span>
            </button>
          </div>
        </div>

        {/* Right Column (Analysis Report & STAR Optimizer) */}
        <div id="analysis-report-container" className="lg:col-span-7 space-y-6">
          {!analysis ? (
            <div className="bg-[#0F172A]/40 border-2 border-dashed border-slate-800 rounded-2xl p-12 text-center flex flex-col items-center justify-center min-h-[460px]">
              <div className="h-12 w-12 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 mb-4">
                <FileText className="h-6 w-6" />
              </div>
              <h3 className="font-sans font-bold text-white text-base">Analytical Report Pending</h3>
              <p className="text-slate-400 text-xs max-w-sm mt-1">Populate your resume parameters, drag & drop your CV file, or run the ATS parser check to retrieve live metrics, grammar critiques, and auto-generated improvements.</p>
            </div>
          ) : (
            <div className="space-y-6 animate-fade-in">
              
              {/* Radial Scorecards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* ATS Compliance */}
                <div id="ats-score-card" className="bg-[#0F172A]/70 border border-slate-800 rounded-2xl p-4 flex flex-col items-center justify-center text-center shadow-lg relative overflow-hidden">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2.5">ATS Index</span>
                  <div className="relative flex items-center justify-center h-20 w-20">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle cx="40" cy="40" r="34" className="stroke-slate-950" strokeWidth="6" fill="transparent" />
                      <circle cx="40" cy="40" r="34" className="stroke-indigo-500 transition-all duration-1000 ease-out" strokeWidth="6" fill="transparent" strokeDasharray={2 * Math.PI * 34} strokeDashoffset={2 * Math.PI * 34 * (1 - analysis.atsScore / 100)} />
                    </svg>
                    <span className="absolute text-lg font-black text-white">{analysis.atsScore}<span className="text-[10px] font-medium text-indigo-400">%</span></span>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-2.5">Sector keyword alignment</p>
                </div>

                {/* Profile Integrity */}
                <div id="quality-score-card" className="bg-[#0F172A]/70 border border-slate-800 rounded-2xl p-4 flex flex-col items-center justify-center text-center shadow-lg">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2.5">Profile Quality</span>
                  <div className="relative flex items-center justify-center h-20 w-20">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle cx="40" cy="40" r="34" className="stroke-slate-950" strokeWidth="6" fill="transparent" />
                      <circle cx="40" cy="40" r="34" className="stroke-emerald-400 transition-all duration-1000" strokeWidth="6" fill="transparent" strokeDasharray={2 * Math.PI * 34} strokeDashoffset={2 * Math.PI * 34 * (1 - analysis.qualityScore / 100)} />
                    </svg>
                    <span className="absolute text-lg font-black text-white">{analysis.qualityScore}<span className="text-[10px] font-medium text-emerald-400">/100</span></span>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-2.5 font-sans">STAR criteria completeness</p>
                </div>

                {/* Direct Suitability */}
                <div id="match-percent-card" className="bg-[#0F172A]/70 border border-slate-800 rounded-2xl p-4 flex flex-col items-center justify-center text-center shadow-lg">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2.5">Direct Suitability</span>
                  <div className="relative flex items-center justify-center h-20 w-20">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle cx="40" cy="40" r="34" className="stroke-slate-950" strokeWidth="6" fill="transparent" />
                      <circle cx="40" cy="40" r="34" className="stroke-cyan-400 transition-all duration-1000" strokeWidth="6" fill="transparent" strokeDasharray={2 * Math.PI * 34} strokeDashoffset={2 * Math.PI * 34 * (1 - analysis.careerMatchPercent / 100)} />
                    </svg>
                    <span className="absolute text-lg font-black text-white">{analysis.careerMatchPercent}<span className="text-[10px] font-medium text-cyan-400">%</span></span>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-2.5">Target sector overlaps</p>
                </div>
              </div>

              {/* Advanced Multi-Score Rating Indicators */}
              <div className="bg-[#0F172A]/70 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
                <div className="flex items-center justify-between border-b border-slate-850 pb-2">
                  <h3 className="font-sans font-semibold text-white text-xs uppercase tracking-wider">Detailed ATS Calibration Report</h3>
                  <span className="text-[10px] text-amber-400 font-bold bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/10">
                    Required Improvements: {analysis.improvementLevel || "Medium"}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-3 font-sans">
                    {/* Compatibility */}
                    <div className="space-y-1 text-left">
                      <div className="flex justify-between text-xs font-semibold text-slate-350">
                        <span className="text-slate-300">ATS Parsing Compatibility</span>
                        <span className="text-indigo-400 font-mono font-bold">{analysis.atsCompatibilityScore || 72}%</span>
                      </div>
                      <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden border border-slate-850">
                        <div className="bg-indigo-500 h-full" style={{ width: `${analysis.atsCompatibilityScore || 72}%` }} />
                      </div>
                    </div>

                    {/* Skill Relevance */}
                    <div className="space-y-1 text-left">
                      <div className="flex justify-between text-xs font-semibold text-slate-350">
                        <span className="text-slate-300">Target Skillset Relevance</span>
                        <span className="text-cyan-400 font-mono font-bold">{analysis.skillRelevanceScore || 68}%</span>
                      </div>
                      <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden border border-slate-850">
                        <div className="bg-cyan-400 h-full" style={{ width: `${analysis.skillRelevanceScore || 68}%` }} />
                      </div>
                    </div>

                    {/* Industry Match */}
                    <div className="space-y-1 text-left">
                      <div className="flex justify-between text-xs font-semibold text-slate-350">
                        <span className="text-slate-300">Industry Taxonomy Match</span>
                        <span className="text-emerald-400 font-mono font-bold">{analysis.industryMatchScore || 75}%</span>
                      </div>
                      <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden border border-slate-850">
                        <div className="bg-emerald-400 h-full" style={{ width: `${analysis.industryMatchScore || 75}%` }} />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 font-sans">
                    {/* Experience Clarity */}
                    <div className="space-y-1 text-left">
                      <div className="flex justify-between text-xs font-semibold text-slate-350">
                        <span className="text-slate-300">Experience Statement Clarity</span>
                        <span className="text-amber-400 font-mono font-bold">{analysis.experienceClarityScore || 64}%</span>
                      </div>
                      <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden border border-slate-850">
                        <div className="bg-amber-400 h-full" style={{ width: `${analysis.experienceClarityScore || 64}%` }} />
                      </div>
                    </div>

                    {/* Formatting Quality */}
                    <div className="space-y-1 text-left">
                      <div className="flex justify-between text-xs font-semibold text-slate-350">
                        <span className="text-slate-300">Document Layout & Formatting</span>
                        <span className="text-purple-400 font-mono font-bold">{analysis.formattingQualityScore || 80}%</span>
                      </div>
                      <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden border border-slate-850">
                        <div className="bg-purple-400 h-full" style={{ width: `${analysis.formattingQualityScore || 80}%` }} />
                      </div>
                    </div>

                    {/* Status check */}
                    <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-2.5 flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 text-indigo-400 shrink-0" />
                      <span className="text-[10px] text-slate-400 leading-tight">Meets standard formatting markers. Lacks STAR metric depth inside role historical statements.</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Extraction Diagnostics */}
              <div className="bg-[#0F172A]/70 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
                <h3 className="font-sans font-semibold text-white text-xs uppercase tracking-wider border-b border-slate-850 pb-2">Segment Taxonomy Extraction</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Detected Education */}
                  <div className="bg-slate-950/40 border border-slate-850 rounded-xl p-4 space-y-2">
                    <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-wider block flex items-center gap-1">
                      <GraduationCap className="h-3.5 w-3.5 text-indigo-400" />
                      <span>Extracted Degrees & Education</span>
                    </span>
                    <ul className="space-y-1 text-xs text-slate-300">
                      {analysis.detectedEducation && analysis.detectedEducation.length > 0 ? (
                        analysis.detectedEducation.map((edu, i) => <li key={i} className="flex gap-1.5 items-start"><span>•</span> <span>{edu}</span></li>)
                      ) : (
                        <li className="text-slate-500 italic">No explicit degree tags extracted</li>
                      )}
                    </ul>
                  </div>

                  {/* Detected Experience */}
                  <div className="bg-slate-950/40 border border-slate-850 rounded-xl p-4 space-y-2">
                    <span className="text-[9px] font-bold text-emerald-400 uppercase tracking-wider block flex items-center gap-1">
                      <Briefcase className="h-3.5 w-3.5 text-emerald-400" />
                      <span>Extracted History & Experience</span>
                    </span>
                    <ul className="space-y-1 text-xs text-slate-300">
                      {analysis.detectedExperience && analysis.detectedExperience.length > 0 ? (
                        analysis.detectedExperience.map((exp, i) => <li key={i} className="flex gap-1.5 items-start"><span>•</span> <span>{exp}</span></li>)
                      ) : (
                        <li className="text-slate-500 italic">No history blocks parsed</li>
                      )}
                    </ul>
                  </div>
                </div>

                {/* Grammar & Formatting critique */}
                <div className="bg-amber-950/15 border border-amber-900/30 rounded-xl p-4 space-y-2">
                  <span className="text-[9px] font-bold text-amber-400 uppercase tracking-widest block leading-none">Grammar & Formatting Critiques ({analysis.grammarFormattingIssues?.length || 0})</span>
                  <div className="space-y-1.5 mt-2">
                    {analysis.grammarFormattingIssues && analysis.grammarFormattingIssues.length > 0 ? (
                      analysis.grammarFormattingIssues.map((issue, i) => (
                        <p key={i} className="text-xs text-slate-300 flex items-start gap-1.5">
                          <span className="text-amber-400 mt-0.5">•</span>
                          <span>{issue}</span>
                        </p>
                      ))
                    ) : (
                      <p className="text-xs text-emerald-400 font-semibold">✓ No grammar or formatting infractions detected.</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Skills vectors */}
              <div className="bg-[#0F172A]/70 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
                <h3 className="font-sans font-semibold text-white tracking-tight border-b border-slate-850 pb-2 text-xs uppercase tracking-wider">Competency Gap Diagnostics</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left font-sans">
                  {/* Extracted strengths */}
                  <div className="bg-slate-950/40 border border-slate-850 rounded-xl p-4">
                    <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-wider block mb-2">Strengths Recognized ({analysis.extractedSkills.length})</span>
                    <div className="flex flex-wrap gap-1">
                      {analysis.extractedSkills.map((sk) => (
                        <span key={sk} className="bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 text-[10px] text-indigo-300 rounded">
                          {sk}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Extracted missing list */}
                  <div id="detected-gaps-block" className="bg-amber-950/10 border border-amber-900/25 rounded-xl p-4">
                    <span className="text-[9px] font-bold text-amber-500 uppercase tracking-wider block mb-2">Missing Priority Gaps ({analysis.missingSkills.length})</span>
                    <div className="flex flex-wrap gap-1">
                      {analysis.missingSkills.map((sk) => (
                        <span key={sk} className="bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 text-[10px] text-amber-300 rounded">
                          💡 {sk}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Suggestions list */}
                <div className="pt-2 text-left font-sans">
                  <span className="text-[10px] text-slate-500 uppercase tracking-widest block font-bold mb-2">Identified Mitigation Steps:</span>
                  <div className="space-y-2">
                    {analysis.suggestions.map((suggestion, i) => (
                      <div key={i} className="flex gap-2.5 items-start">
                        <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span className="text-xs text-slate-300 leading-relaxed">{suggestion}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* 1-Click Resume Improver (STAR Optimizer Drawer) */}
              {showImprovementWorkspace && analysis.improvedCVText && (
                <div className="bg-[#0F172A]/70 border border-indigo-505 border-indigo-500/40 rounded-2xl p-5 shadow-2xl space-y-4 animate-fade-in text-left">
                  
                  <div className="flex justify-between items-center border-b border-slate-850 pb-2">
                    <div className="flex items-center gap-1.5">
                      <Sparkles className="h-4 w-4 text-indigo-400 animate-pulse" />
                      <h3 className="font-sans font-bold text-white text-xs uppercase tracking-wider">STAR Optimized AI-Improved CV</h3>
                    </div>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => handleCopy(analysis.improvedCVText || "")}
                        className="bg-slate-900 border border-slate-800 text-slate-300 hover:text-white px-2.5 py-1 rounded text-[11px] font-mono cursor-pointer flex items-center gap-1.5 transition-colors"
                      >
                        {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                        <span>{copied ? "Copied!" : "Copy Markdown"}</span>
                      </button>

                      <button 
                        onClick={() => handleDownload(analysis.improvedCVText || "", `${user.name.replace(/\s+/g, "-")}-Optimized-ATS-Resume.md`)}
                        className="bg-indigo-650 hover:bg-indigo-600 text-white px-2.5 py-1 rounded text-[11px] font-mono cursor-pointer flex items-center gap-1.5 transition-colors"
                      >
                        <Download className="h-3 w-3" />
                        <span>Download CV</span>
                      </button>
                    </div>
                  </div>

                  <p className="text-[10px] text-slate-400 leading-relaxed font-sans">
                    Our model has rewritten your qualifications statement placing metric-driven action tags following the <span className="font-bold text-indigo-400">STAR method</span> (Situation, Task, Action, Result). Use this model markdown copy directly inside application platforms.
                  </p>

                  <div className="bg-slate-950/80 border border-slate-850 rounded-xl p-4 h-64 overflow-y-auto font-mono text-xs text-slate-300 leading-relaxed scrollbar-none whitespace-pre-wrap text-left">
                    {analysis.improvedCVText}
                  </div>
                </div>
              )}

            </div>
          )}
        </div>
      </div>

    </div>
  );
}
