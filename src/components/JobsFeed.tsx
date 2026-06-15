import { useState, useEffect } from "react";
import { 
  Briefcase, AlertCircle, Sparkles, Bookmark, DollarSign, MapPin, 
  Building, ToggleLeft, ToggleRight, Layers, Copy, Check, Send, 
  Info, Clock, RefreshCw 
} from "lucide-react";
import { User, Job } from "../types";

interface JobsFeedProps {
  user: User;
  onUpdateUser: (updatedUser: User) => void;
}

interface ApplicationTip {
  suitabilityStrength: string;
  reasoning: string;
  followUpEmailTemplate: string;
  tipsToSuccess: string[];
}

export default function JobsFeed({ user, onUpdateUser }: JobsFeedProps) {
  const [activeSubTab, setActiveSubTab] = useState<"search" | "kanban">("search");
  
  // Search state
  const [jobs, setJobs] = useState<Job[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [remoteOnly, setRemoteOnly] = useState(false);
  const [minSalary, setMinSalary] = useState("75000");
  const [selectedIndustry, setSelectedIndustry] = useState("all");
  const [isLoading, setIsLoading] = useState(false);
  const [activeJob, setActiveJob] = useState<Job | null>(null);

  // Kanban & AI Tips state
  const [selectedTrackerJob, setSelectedTrackerJob] = useState<Job | null>(null);
  const [tipsLoading, setTipsLoading] = useState(false);
  const [appTips, setAppTips] = useState<ApplicationTip | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchJobs();
  }, [remoteOnly, minSalary, selectedIndustry]);

  const fetchJobs = async () => {
    setIsLoading(true);
    try {
      const resp = await fetch(`/api/jobs/search?userId=${user.id}&q=${encodeURIComponent(searchQuery)}&remote=${remoteOnly}&minSalary=${minSalary}&industry=${selectedIndustry === "all" ? "" : selectedIndustry}`);
      if (resp.ok) {
        const data = await resp.json();
        setJobs(data);
        if (data.length > 0 && !activeJob) {
          setActiveJob(data[0]);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAction = async (jobId: string, action: "save" | "unsave" | "apply") => {
    try {
      const response = await fetch("/api/jobs/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          jobId,
          action
        })
      });

      if (response.ok) {
        const data = await response.json();
        onUpdateUser(data.user);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdateApplicationStatus = async (jobId: string, newStatus: string) => {
    try {
      // Modify client status of applied record & sync
      const modifiedApplied = (user.appliedJobs || []).map(item => {
        if (item.jobId === jobId) {
          return { ...item, status: newStatus };
        }
        return item;
      });

      // Update backend user profile
      const response = await fetch("/api/user/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: user.id,
          appliedJobs: modifiedApplied
        })
      });
      
      const updatedAppliedJobs = (user.appliedJobs || []).map(a => a.jobId === jobId ? { ...a, status: newStatus } : a);
      const updatedUser: User = {
        ...user,
        appliedJobs: updatedAppliedJobs
      };
      onUpdateUser(updatedUser);
    } catch (e) {
      console.error("Failed transition state update", e);
    }
  };

  const handleFetchAiTips = async (job: Job) => {
    setSelectedTrackerJob(job);
    setTipsLoading(true);
    setAppTips(null);
    try {
      const resumeContext = user.resumeAnalysis?.improvedCVText || "";
      const res = await fetch("/api/tracker/ai-tips", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobId: job.id,
          resumeText: resumeContext
        })
      });
      if (res.ok) {
        const data = await res.json();
        setAppTips(data);
      }
    } catch (e) {
      console.error("Failed compiling tips", e);
    } finally {
      setTipsLoading(false);
    }
  };

  const handleCopyText = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isSaved = (jobId: string) => user.savedJobs?.includes(jobId);
  const isApplied = (jobId: string) => user.appliedJobs?.some(a => a.jobId === jobId);

  // Filter jobs for Kanban stages
  const getAppliedJobsInStage = (stageName: string) => {
    const appliedMeta = (user.appliedJobs || []).filter(item => {
      const itemStatus = item.status || "Applied";
      return itemStatus.toLowerCase() === stageName.toLowerCase();
    });
    return jobs.filter(j => appliedMeta.some(meta => meta.jobId === j.id));
  };

  return (
    <div id="smart-job-matcher-module" className="space-y-6">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-slate-800 pb-4 gap-4 text-left">
        <div>
          <h1 className="font-sans font-extrabold text-2xl tracking-tight text-white mb-1">Smart Jobs Matcher</h1>
          <p className="text-slate-400 text-xs">Query career opportunities, monitor candidacy percentages, and track application flows with AI follow-up assistance.</p>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1.5 text-[11px] font-semibold text-emerald-400 border border-emerald-500/20 shrink-0">
          <Building className="h-3.5 w-3.5" />
          <span>Recommendations Active</span>
        </div>
      </div>

      {/* Navigation subtabs */}
      <div className="flex border-b border-slate-800 gap-1.5 pb-0.5 text-left font-sans">
        <button
          onClick={() => setActiveSubTab("search")}
          className={`px-4 py-2 text-xs font-semibold rounded-t-xl border-b-2 transition-all cursor-pointer ${
            activeSubTab === "search"
              ? "border-indigo-500 text-white bg-indigo-550/5"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          🔍 Smart Search & Match
        </button>
        <button
          onClick={() => setActiveSubTab("kanban")}
          className={`px-4 py-2 text-xs font-semibold rounded-t-xl border-b-2 transition-all cursor-pointer ${
            activeSubTab === "kanban"
              ? "border-indigo-500 text-white bg-indigo-550/5"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          📋 SaaS Application Kanban Board
        </button>
      </div>

      {/* SUBTAB CONTENT 1: JOB SEARCHING & DETAILS */}
      {activeSubTab === "search" && (
        <div className="space-y-6 animate-fade-in text-left">
          {/* Filters Bar */}
          <div className="bg-[#0F172A]/70 border border-slate-800 rounded-2xl p-5 shadow-xl backdrop-blur-md space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
              
              {/* Keyword text search */}
              <div className="md:col-span-5 text-left font-sans">
                <label htmlFor="job-keyword-search" className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1.5">Keyword Search</label>
                <div className="relative">
                  <input
                    id="job-keyword-search"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="e.g. Node, Python, React, AWS..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-4 pr-24 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 placeholder-slate-705"
                  />
                  <button
                    onClick={fetchJobs}
                    className="absolute right-1.5 top-1.5 bg-indigo-650 hover:bg-indigo-600 text-white rounded-lg px-3 py-1 text-[10px] font-bold uppercase cursor-pointer"
                  >
                    Search
                  </button>
                </div>
              </div>

              {/* Industry Filter dropdown */}
              <div className="md:col-span-3 text-left font-sans">
                <label htmlFor="select-industry" className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1.5">Industry Sector</label>
                <select
                  id="select-industry"
                  value={selectedIndustry}
                  onChange={(e) => setSelectedIndustry(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="all">All Sectors</option>
                  <option value="Artificial Intelligence">🤖 Artificial Intelligence</option>
                  <option value="SaaS Dev Tools">💻 SaaS Dev Tools</option>
                  <option value="Cloud Infrastructure">☁️ Cloud Infrastructure</option>
                  <option value="E-Commerce Tech">🛒 E-Commerce Tech</option>
                  <option value="Fintech Platforms">📈 Fintech Platforms</option>
                </select>
              </div>

              {/* Salary threshold */}
              <div className="md:col-span-2 text-left font-sans">
                <label htmlFor="select-salary" className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1.5">Min Salary</label>
                <select
                  id="select-salary"
                  value={minSalary}
                  onChange={(e) => setMinSalary(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="60000">$60,000 +</option>
                  <option value="75000">$75,000 +</option>
                  <option value="90000">$90,000 +</option>
                  <option value="110000">$110,000 +</option>
                  <option value="130000">$130,000 +</option>
                </select>
              </div>

              {/* Remote Toggle */}
              <div className="md:col-span-2 flex items-center justify-between bg-slate-955 bg-slate-950 border border-slate-850 rounded-xl px-4 py-2.5 h-[36px]">
                <span className="text-xs font-bold text-slate-300">Remote only</span>
                <button
                  onClick={() => setRemoteOnly(!remoteOnly)}
                  className="text-indigo-400 focus:outline-none cursor-pointer flex items-center"
                >
                  {remoteOnly ? (
                    <ToggleRight className="h-6 w-6 text-indigo-400 fill-indigo-500/10" />
                  ) : (
                    <ToggleLeft className="h-6 w-6 text-slate-500" />
                  )}
                </button>
              </div>

            </div>
          </div>

          {/* Core Results split container */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Left side Recommendations Feed */}
            <div className="lg:col-span-5 space-y-3">
              <span className="text-[10px] text-slate-550 uppercase tracking-wider block font-bold">Recommendations Matching ({jobs.length})</span>
              <div className="max-h-[520px] overflow-y-auto space-y-2 pr-1 scrollbar-none">
                {isLoading ? (
                  <div className="py-20 text-center font-mono text-xs text-indigo-400 font-bold animate-pulse">
                    COMPILING REAL-TIME JOB TAXONOMIES...
                  </div>
                ) : jobs.length === 0 ? (
                  <p className="text-xs text-slate-500 py-8 text-center bg-slate-950/20 border border-slate-850/40 rounded-xl">No open target matches detected.</p>
                ) : (
                  jobs.map((job) => {
                    const matchPercent = job.matchPercent || 50;
                    return (
                      <div
                        key={job.id}
                        onClick={() => setActiveJob(job)}
                        className={`p-4 rounded-xl border transition-all flex flex-col justify-between cursor-pointer ${
                          activeJob?.id === job.id
                            ? "border-indigo-505 border-indigo-500 bg-indigo-500/10 shadow-lg"
                            : "border-slate-800 bg-[#0F172A]/70 hover:border-slate-700"
                        }`}
                      >
                        <div className="flex justify-between items-start gap-2 text-left">
                          <div>
                            <span className="text-[9px] uppercase font-mono font-bold tracking-widest text-indigo-400">{job.company}</span>
                            <h4 className="text-xs font-extrabold text-white mt-0.5 leading-snug">{job.title}</h4>
                            <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1 leading-none">
                              <MapPin className="h-3 w-3 text-slate-500" />
                              <span>{job.location}</span>
                            </p>
                          </div>

                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold shrink-0 font-mono ${
                            matchPercent >= 75
                              ? "bg-emerald-500/15 border border-emerald-500/20 text-emerald-400"
                              : "bg-indigo-500/10 border border-indigo-500/20 text-indigo-300"
                          }`}>
                            {matchPercent}% Match
                          </span>
                        </div>

                        <div className="flex justify-between items-center border-t border-slate-850 mt-4 pt-2 text-[10px] font-mono">
                          <span className="font-bold text-indigo-350">${job.salaryMin.toLocaleString()} - ${job.salaryMax.toLocaleString()} / Yr</span>
                          <div className="flex gap-2 font-bold font-sans">
                            {isSaved(job.id) && <span className="text-indigo-400 text-[10px]">Saved</span>}
                            {isApplied(job.id) && <span className="text-emerald-400 text-[10px]">✓ Applied</span>}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Right Detailed Descriptions Pane */}
            <div className="lg:col-span-7">
              {!activeJob ? (
                <div className="bg-[#0F172A]/40 border-2 border-dashed border-slate-800 rounded-2xl p-12 text-center min-h-[440px] flex flex-col items-center justify-center">
                  <Briefcase className="h-8 w-8 text-slate-500 mb-4" />
                  <h3 className="font-bold text-white text-sm">Opening Specifications Unselected</h3>
                  <p className="text-slate-400 text-xs max-w-xs mt-1">Choose an enterprise vacancy from the left suggestions column to cross-compile requirement match checkpoints.</p>
                </div>
              ) : (
                <div className="bg-[#0F172A]/70 border border-slate-800 rounded-2xl p-5 shadow-2xl relative overflow-hidden space-y-4">
                  
                  <div className="flex justify-between items-start gap-4 border-b border-slate-850 pb-4">
                    <div>
                      <span className="text-[10px] uppercase font-mono font-bold tracking-widest text-[#a5b4fc] block">{activeJob.company}</span>
                      <h3 className="text-base font-extrabold text-white mt-1 leading-snug">{activeJob.title}</h3>
                      
                      <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-slate-400 font-medium font-sans">
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-slate-500" />
                          <span>{activeJob.location}</span>
                        </span>
                        <span className="h-1 w-1 bg-slate-800 rounded-full" />
                        <span>💼 {activeJob.type}</span>
                        <span className="h-1 w-1 bg-slate-800 rounded-full" />
                        <span className="flex items-center gap-0.5 text-indigo-300 font-semibold font-mono">
                          <DollarSign className="h-3.5 w-3.5" />
                          <span>{activeJob.salaryMin.toLocaleString()} - {activeJob.salaryMax.toLocaleString()} / Yr</span>
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {/* Save action */}
                      <button
                        onClick={() => handleAction(activeJob.id, isSaved(activeJob.id) ? "unsave" : "save")}
                        className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                          isSaved(activeJob.id)
                            ? "bg-indigo-500/10 border-indigo-500/30 text-indigo-400"
                            : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
                        }`}
                      >
                        <Bookmark className={`h-4 w-4 ${isSaved(activeJob.id) ? "fill-indigo-400" : ""}`} />
                      </button>

                      {/* Apply action */}
                      <button
                        onClick={() => handleAction(activeJob.id, "apply")}
                        disabled={isApplied(activeJob.id)}
                        className={`px-4 py-2 font-bold text-xs uppercase tracking-wider rounded-xl cursor-pointer border transition-colors ${
                          isApplied(activeJob.id)
                            ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                            : "bg-indigo-650 text-white border-transparent hover:bg-indigo-600"
                        }`}
                      >
                        {isApplied(activeJob.id) ? "✓ Applied" : "⚡ Apply Instantly"}
                      </button>
                    </div>
                  </div>

                  {/* Suitability Chance cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center gap-3 bg-indigo-500/5 text-white p-4 rounded-xl border border-indigo-500/15">
                      <Sparkles className="h-5 w-5 text-indigo-400 shrink-0" />
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block leading-none">Candidacy suitability rate</span>
                        <span className="text-xs font-semibold text-white mt-1.5 inline-flex items-center gap-1.5 uppercase font-mono">
                          <span className="inline-block h-1.5 w-1.5 rounded-full bg-indigo-400 animate-pulse" />
                          <span>{activeJob.selectionChance} Match level</span>
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 bg-amber-500/5 text-white p-4 rounded-xl border border-amber-500/15">
                      <AlertCircle className="h-5 w-5 text-amber-550 shrink-0 animate-bounce" />
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block leading-none">Identified Omissions Gaps</span>
                        <p className="text-xs text-white font-medium mt-1.5">💡 {activeJob.missingSkills?.length || 0} gaps remain in profile metrics.</p>
                      </div>
                    </div>
                  </div>

                  {/* Skills checks */}
                  <div className="bg-slate-950/60 border border-slate-850 rounded-xl p-5">
                    <span className="text-[10px] font-bold text-[#a5b4fc] tracking-widest uppercase block mb-3 pl-0.5">Tactical competency check</span>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                      
                      <div>
                        <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-wider block mb-2">Required by company ({activeJob.requiredSkills.length})</span>
                        <div className="flex flex-wrap gap-1">
                          {activeJob.requiredSkills.map((sk) => (
                            <span key={sk} className="bg-slate-900 border border-slate-800 px-2 py-0.5 text-xs text-slate-350 rounded font-sans">
                              {sk}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div>
                        <span className="text-[9px] font-bold text-amber-500 tracking-wider block mb-2 uppercase">Your Profile Gaps ({activeJob.missingSkills?.length || 0})</span>
                        <div className="flex flex-wrap gap-1">
                          {activeJob.missingSkills && activeJob.missingSkills.length > 0 ? (
                            activeJob.missingSkills.map((sk) => (
                              <span key={sk} className="bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 text-xs text-amber-300 rounded font-sans">
                                ⚠️ {sk}
                              </span>
                            ))
                          ) : (
                            <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1.5 bg-emerald-500/5 px-2 py-1 rounded border border-emerald-555 border-emerald-500/15">
                              ✓ Perfect Alignment!
                            </span>
                          )}
                        </div>
                      </div>

                    </div>
                  </div>

                  {/* Description plain */}
                  <div className="text-slate-300 text-xs leading-relaxed space-y-2">
                    <span className="text-[10px] text-slate-500 tracking-widest uppercase block">Full Role specifications</span>
                    <p className="bg-slate-950/40 p-4 rounded-xl border border-slate-850 text-xs text-slate-300 leading-normal whitespace-pre-wrap">{activeJob.description}</p>
                  </div>

                </div>
              )}
            </div>

          </div>
        </div>
      )}

      {/* SUBTAB CONTENT 2: SAAS KANBAN BOARD & FOLLOWUP GENERATOR */}
      {activeSubTab === "kanban" && (
        <div className="space-y-6 animate-fade-in text-left">
          
          <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-2xl text-slate-400 text-xs flex gap-3 items-center">
            <Info className="h-5 w-5 text-indigo-400 shrink-0" />
            <p>Customize application stages on your personal board. Click <span className="font-bold text-indigo-400">"Draft AI Follow-up"</span> on any checked card to automatically compose personalized recruiter cover notes using Gemini.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 items-start font-sans">
            
            {/* COLUMN 1: APPLIED */}
            {[
              { statusId: "Applied", label: "Applied & Sent", barColor: "bg-indigo-500" },
              { statusId: "Interview Scheduled", label: "Interviewing", barColor: "bg-cyan-500" },
              { statusId: "Offer Extended", label: "Offer Decision Made", barColor: "bg-emerald-500" },
              { statusId: "Archived", label: "Archived / Decline", barColor: "bg-slate-700" }
            ].map((col) => {
              const columnJobs = getAppliedJobsInStage(col.statusId);
              return (
                <div key={col.statusId} className="bg-[#0F172A]/80 border border-slate-800/80 rounded-2xl p-4 space-y-3 min-h-[460px] flex flex-col">
                  
                  <div className="flex justify-between items-center border-b border-slate-850 pb-2.5">
                    <div className="flex items-center gap-1.5">
                      <span className={`h-2 w-2 rounded-full ${col.barColor}`} />
                      <span className="text-xs font-bold text-white">{col.label}</span>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-[9px] font-bold font-mono text-slate-300">{columnJobs.length}</span>
                  </div>

                  <div className="space-y-2 flex-1 overflow-y-auto max-h-[380px] scrollbar-none">
                    {columnJobs.length === 0 ? (
                      <div className="py-20 text-center text-slate-500 italic text-[10px]">
                        No active records
                      </div>
                    ) : (
                      columnJobs.map((j) => (
                        <div key={j.id} className="bg-slate-950/60 border border-slate-850 rounded-xl p-3 space-y-3 shadow-md">
                          <div>
                            <span className="text-[9px] font-bold font-mono text-indigo-305 text-indigo-400 uppercase tracking-wider">{j.company}</span>
                            <h5 className="text-xs font-bold text-white mt-0.5 leading-snug">{j.title}</h5>
                            <span className="text-[9px] text-slate-400 font-mono italic leading-none font-medium mt-1 inline-block">⏳ Fit Match: {j.matchPercent || 60}%</span>
                          </div>

                          {/* Quick Stage shifting dropdown */}
                          <div className="space-y-1">
                            <label className="text-[8px] font-bold text-slate-500 uppercase block font-mono">Move Stage</label>
                            <select
                              value={col.statusId}
                              onChange={(e) => handleUpdateApplicationStatus(j.id, e.target.value)}
                              className="w-full bg-slate-900 border border-slate-800 rounded px-1.5 py-1 text-[10px] text-slate-300 focus:outline-none"
                            >
                              <option value="Applied">Applied & Sent</option>
                              <option value="Interview Scheduled">Interviewing</option>
                              <option value="Offer Extended">Offer Decision Made</option>
                              <option value="Archived">Archived / Decline</option>
                            </select>
                          </div>

                          <button
                            onClick={() => handleFetchAiTips(j)}
                            className="w-full py-1.5 bg-indigo-500/10 border border-indigo-550 border-indigo-500/15 hover:bg-slate-900 transition-colors rounded text-[9px] font-bold tracking-wider uppercase text-indigo-400 flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <Sparkles className="h-3 w-3 animate-pulse" />
                            <span>Draft AI Follow-up</span>
                          </button>
                        </div>
                      ))
                    )}
                  </div>

                </div>
              );
            })}

          </div>

          {/* DYNAMIC AI ADVISOR DRAWER / DRAUGHT OUTPUT PANEL */}
          {selectedTrackerJob && (
            <div className="bg-[#0F172A]/70 border border-slate-800 rounded-2xl p-5 shadow-2xl space-y-4 animate-fade-in relative">
              
              <div className="flex justify-between items-center border-b border-slate-850 pb-2.5">
                <div className="flex items-center gap-1.5 text-left">
                  <Sparkles className="h-4.5 w-4.5 text-indigo-400" />
                  <div>
                    <h3 className="font-sans font-bold text-white text-xs uppercase tracking-wider">AI Recruiter outreach advisor</h3>
                    <p className="text-[10px] text-slate-400 leading-none">Drafting specialized candidacy follow-up templates for {selectedTrackerJob.company}</p>
                  </div>
                </div>

                <button 
                  onClick={() => setSelectedTrackerJob(null)}
                  className="px-2.5 py-1 bg-slate-905 bg-slate-900 rounded border border-slate-800 text-slate-300 hover:text-white text-[10px] cursor-pointer"
                >
                  Close panel
                </button>
              </div>

              {tipsLoading ? (
                <div className="py-20 text-center font-mono text-xs text-indigo-400 font-extrabold animate-pulse">
                  CRUNCHING RECRUITER TAXONOMY VECTORS WITH GEMINI PROMPT MODULES...
                </div>
              ) : appTips ? (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-1 animate-fade-in font-sans">
                  
                  {/* Suitability details */}
                  <div className="lg:col-span-5 space-y-4">
                    
                    <div className="bg-slate-950/40 border border-slate-850 rounded-xl p-4 text-left">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Direct Candidate Fit Grade</span>
                      <span className="inline-flex items-center gap-1 bg-indigo-500/15 border border-indigo-500/20 px-2 rounded-lg text-indigo-455 text-indigo-300 text-xs font-mono font-bold mt-1.5">
                        <span>★ {appTips.suitabilityStrength} Profile Suitability</span>
                      </span>
                      <p className="text-xs text-slate-300 mt-2.5 leading-relaxed leading-normal">{appTips.reasoning}</p>
                    </div>

                    {/* Checkpoints checklist */}
                    <div className="bg-slate-950/40 border border-slate-850 rounded-xl p-4 text-left space-y-2">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block border-b border-slate-850 pb-1 flex items-center gap-1 text-slate-300">
                        <Clock className="h-3.5 w-3.5" />
                        <span>Pre-Interview Preparation Roadmap</span>
                      </span>
                      <ul className="space-y-1.5 mt-2 text-xs text-slate-300">
                        {appTips.tipsToSuccess.map((tip, i) => (
                          <li key={i} className="flex gap-2 items-start">
                            <span className="text-indigo-400 mt-0.5">•</span>
                            <span>{tip}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                  </div>

                  {/* Outreach cover note */}
                  <div className="lg:col-span-7 space-y-3 text-left">
                    <div className="flex justify-between items-center pl-1">
                      <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Recruiter Outreach Draft</span>
                      <button
                        onClick={() => handleCopyText(appTips.followUpEmailTemplate)}
                        className="text-[10px] text-indigo-400 font-mono font-bold hover:text-white cursor-pointer inline-flex items-center gap-1 transition-colors"
                      >
                        {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                        <span>{copied ? "Copied Cover Note!" : "Copy outreach text"}</span>
                      </button>
                    </div>

                    <div className="bg-slate-95 w-full bg-slate-950/85 border border-slate-850 rounded-xl p-4 font-mono text-xs text-slate-300 leading-relaxed max-h-[300px] overflow-y-auto white-space-pre-wrap">
                      {appTips.followUpEmailTemplate}
                    </div>
                  </div>

                </div>
              ) : (
                <div className="py-12 text-center text-slate-400 text-xs italic">
                  Tips collection failed. Try selecting another checklist.
                </div>
              )}

            </div>
          )}

        </div>
      )}

    </div>
  );
}
