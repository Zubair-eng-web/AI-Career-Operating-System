import { useState, useEffect } from "react";
import { 
  Trophy, Flame, Clock, CheckSquare, Sparkles, FileText, 
  Map, Award, Briefcase, TrendingUp, ChevronRight, Settings, Command, Cpu
} from "lucide-react";

import { User } from "./types";
import Navigation from "./components/Navigation";
import Hero from "./components/Hero";
import ResumeAnalyzer from "./components/ResumeAnalyzer";
import RoadmapView from "./components/RoadmapView";
import InterviewLab from "./components/InterviewLab";
import JobsFeed from "./components/JobsFeed";
import AnalyticsDashboard from "./components/AnalyticsDashboard";
import AdminPanel from "./components/AdminPanel";
import Chatbot from "./components/Chatbot";
import ProfileSettings from "./components/ProfileSettings";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Auto sign in from LocalStorage if session is active
  useEffect(() => {
    const savedEmail = localStorage.getItem("careeros_session_email");
    if (savedEmail) {
      handleLogin(savedEmail, "");
    }
  }, []);

  const handleLogin = async (email: string, name: string) => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, name })
      });

      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
        localStorage.setItem("careeros_session_email", data.user.email);
      }
    } catch (e) {
      console.error("Login session failed", e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("careeros_session_email");
    setActiveTab("dashboard");
  };

  const handleUpdateUser = (updatedUser: User) => {
    setUser(updatedUser);
  };

  // Route components dynamically based on tab state
  const renderTabContent = () => {
    if (!user) return null;

    switch (activeTab) {
      case "dashboard":
        return renderDashboard();
      case "resume":
        return <ResumeAnalyzer user={user} onUpdateUser={handleUpdateUser} />;
      case "roadmap":
        return <RoadmapView user={user} onUpdateUser={handleUpdateUser} />;
      case "interview":
        return <InterviewLab user={user} onUpdateUser={handleUpdateUser} />;
      case "jobs":
        return <JobsFeed user={user} onUpdateUser={handleUpdateUser} />;
      case "analytics":
        return <AnalyticsDashboard user={user} />;
      case "admin":
        return <AdminPanel />;
      case "profile":
        return <ProfileSettings user={user} onUpdateUser={handleUpdateUser} />;
      default:
        return renderDashboard();
    }
  };

  // Corporate bento-grid hub
  const renderDashboard = () => {
    if (!user) return null;

    const completedCount = user.roadmap?.weeks.reduce((acc, week) => 
      acc + week.tasks.filter(t => t.completed).length, 0) || user.completedTasks?.length || 2;
    
    const totalCount = user.roadmap?.weeks.reduce((acc, week) => 
      acc + week.tasks.length, 0) || 6;

    const currentLevel = Math.floor((user.xp || 100) / 1000) + 1;

    return (
      <div id="dashboard-hub" className="mx-auto max-w-7xl px-2 py-4 sm:px-4 lg:px-6 space-y-6 animate-fade-in text-left">
        
        {/* Welcome Block Card (Indented with sleek radial gradient background) */}
        <div className="bg-[#0f172a] border border-slate-800 rounded-2xl p-6 text-white relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 h-40 w-40 translate-x-12 -translate-y-12 rounded-full bg-indigo-500/10 blur-xl" />
          <div className="absolute bottom-0 left-1/3 h-24 w-24 rounded-full bg-cyan-500/5 blur-xl" />

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 relative z-10 items-center">
            <div className="md:col-span-8 space-y-3">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-400 border border-indigo-500/20">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Executive Cockpit Active</span>
              </div>
              <h2 className="font-sans font-black text-2xl sm:text-3xl tracking-tight leading-tight">
                Welcome back, <span className="bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">{user.name}</span>
              </h2>
              <p className="text-slate-400 text-xs sm:text-sm leading-relaxed max-w-xl">
                Your profile metrics and target credentials are synchronized. Guide your progress from <span className="font-semibold text-white">{user.title}</span> to your aspiration target <span className="underline decoration-indigo-500 decoration-2 font-semibold text-white">{user.targetRole || "Full Stack AI Engineer"}</span>.
              </p>
            </div>

            {/* Level badge widget */}
            <div className="md:col-span-4 bg-slate-900/60 border border-slate-800 rounded-2xl p-5 backdrop-blur-md flex flex-row items-center justify-between">
              <div>
                <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest font-mono">Expert Level</p>
                <p className="text-xl font-extrabold text-white mt-0.5">Rank {currentLevel}</p>
                <span className="text-xs text-slate-450 text-slate-400 leading-none">{user.xp} XP total points</span>
              </div>
              <div className="h-11 w-11 rounded-xl bg-indigo-600/15 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shadow-inner">
                <Trophy className="h-5.5 w-5.5" />
              </div>
            </div>
          </div>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left Column content */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Resume Analytics widget */}
            <div id="widget-resume" className="bg-[#0F172A]/70 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-md flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
              <div className="space-y-2 text-left">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-indigo-600/10 text-indigo-400 border border-indigo-500/10 rounded-lg shrink-0">
                    <FileText className="h-5 w-5" />
                  </div>
                  <h3 className="font-sans font-bold text-white text-base">ATS Compliance Analyzer</h3>
                </div>
                <p className="text-slate-450 text-slate-400 text-xs leading-relaxed max-w-sm">Evaluates CV structure under industry ATS algorithms, highlighting critical skill deficiencies.</p>
                
                {user.resumeAnalysis ? (
                  <div className="flex gap-4 pt-1 font-mono text-[11px]">
                    <p className="text-slate-400">🎯 ATS Integrity: <span className="font-bold text-indigo-400">{user.resumeAnalysis.atsScore}%</span></p>
                    <p className="text-slate-400">⚡ Gap Fit Rate: <span className="font-bold text-cyan-450 text-cyan-400">{user.resumeAnalysis.careerMatchPercent}%</span></p>
                  </div>
                ) : (
                  <span className="inline-block bg-slate-905 bg-slate-900 border border-slate-800 text-slate-400 text-[9px] font-bold px-2 py-0.5 rounded uppercase font-mono tracking-wider">Evaluation pending</span>
                )}
              </div>

              <button
                id="btn-dash-resume"
                onClick={() => setActiveTab("resume")}
                className="inline-flex items-center gap-1 text-xs font-bold text-indigo-400 hover:text-indigo-300 transition-all cursor-pointer"
              >
                <span>{user.resumeAnalysis ? "Refine Analysis" : "Initialize Scanner"}</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Resume Gaps results block */}
            {user.resumeAnalysis && (
              <div className="bg-[#0F172A]/70 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-md text-left space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Mitigation checklist</span>
                  <span className="text-[9px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded font-mono font-bold uppercase tracking-wider">Required Focus</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {user.resumeAnalysis.suggestions.slice(0, 2).map((suggestion, idx) => (
                    <div key={idx} className="flex gap-2.5 items-start">
                      <div className="h-1.5 w-1.5 rounded-full bg-indigo-400 shrink-0 mt-1.5" />
                      <p className="text-xs text-slate-300 leading-relaxed">{suggestion}</p>
                    </div>
                  ))}
                  
                  {user.resumeAnalysis.missingSkills.slice(0, 3).length > 0 && (
                    <div className="md:col-span-2 flex flex-wrap gap-1.5 pt-3 border-t border-slate-800">
                      <span className="text-[10px] font-semibold text-slate-500 uppercase py-1 shrink-0">Priority Missing Competencies:</span>
                      {user.resumeAnalysis.missingSkills.slice(0, 4).map((sk) => (
                        <span key={sk} className="bg-slate-900 border border-slate-800 text-slate-300 px-2.5 py-0.5 text-[10px] font-bold rounded-lg"># {sk}</span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Smart Jobs matching panel preview */}
            <div className="bg-[#0F172A]/70 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-md space-y-4">
              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-indigo-600/10 text-indigo-400 border border-indigo-500/10 rounded-lg">
                    <Briefcase className="h-5 w-5" />
                  </div>
                  <h3 className="font-sans font-bold text-white text-base">Top Curated Job Recommendations</h3>
                </div>

                <button
                  id="btn-dash-jobs"
                  onClick={() => setActiveTab("jobs")}
                  className="text-xs font-bold text-indigo-450 text-indigo-400 hover:text-indigo-300 transition-colors cursor-pointer"
                >
                  Configure search →
                </button>
              </div>

              {/* Matched jobs row templates */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { company: "Vercel", title: "Full Stack AI Engineer", salary: "140k - 180k", fit: "92%" },
                  { company: "Supabase", title: "Staff Database Expert", salary: "115k - 150k", fit: "85%" }
                ].map((jobSample) => (
                  <div key={jobSample.company} className="bg-slate-900/40 hover:bg-slate-900/80 border border-slate-800 text-left p-4 rounded-xl transition-all flex justify-between items-center">
                    <div>
                      <span className="text-[9px] font-bold text-slate-500 tracking-wider uppercase font-mono">{jobSample.company}</span>
                      <h4 className="text-xs font-bold text-white mt-0.5">{jobSample.title}</h4>
                      <p className="text-[10px] text-slate-400 mt-1">${jobSample.salary} / yr</p>
                    </div>

                    <span className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/35 text-[10px] font-mono font-bold px-2 py-1 rounded">
                      {jobSample.fit} Fit Match
                    </span>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Right Column widgets panel */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Quick Profile config alignment card */}
            <div className="bg-[#0F172A]/70 border border-slate-800 rounded-2xl p-5 shadow-xl backdrop-blur-md text-left space-y-3">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none">Target Alignment parameters</p>
              
              <div className="space-y-2.5">
                <div>
                  <span className="text-[9px] font-semibold text-slate-500 uppercase tracking-wider block">Target Role</span>
                  <p className="text-xs font-bold text-white mt-0.5">{user.targetRole || "Full Stack AI Engineer"}</p>
                </div>
                
                <div>
                  <span className="text-[9px] font-semibold text-slate-500 uppercase tracking-wider block">Experience Level</span>
                  <p className="text-xs font-bold text-indigo-455 text-indigo-400 mt-0.5">{user.experienceLevel || "Junior"} Specialist</p>
                </div>
              </div>

              <button
                id="btn-dash-profile"
                onClick={() => setActiveTab("profile")}
                className="w-full text-center py-2.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-xl text-xs font-bold text-slate-300 hover:text-white flex items-center justify-center gap-1 cursor-pointer transition-colors"
              >
                <Settings className="h-3.5 w-3.5" />
                <span>Adjust alignment factors</span>
              </button>
            </div>

            {/* Quick stats grid */}
            <div className="grid grid-cols-2 gap-4">
              {/* Daily streak bento */}
              <div id="dash-streak-bento" className="bg-[#0F172A]/70 border border-slate-800/80 p-4 rounded-xl text-center flex flex-col items-center justify-center">
                <Flame className="h-5 w-5 fill-amber-500 text-amber-500 mb-1" />
                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider font-mono">Current Streak</span>
                <p className="text-lg font-black text-white mt-0.5">{user.streak} Days</p>
              </div>

              {/* Hours Logged bento */}
              <div className="bg-[#0F172A]/70 border border-slate-800/80 p-4 rounded-xl text-center flex flex-col items-center justify-center">
                <Clock className="h-5 w-5 text-cyan-400 mb-1" />
                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider font-mono">Hours Logged</span>
                <p className="text-lg font-black text-white mt-0.5">{user.learningHours} Hrs</p>
              </div>
            </div>

            {/* Syllabus/Roadmap overview progress logger card */}
            <div className="bg-[#0F172A]/70 border border-slate-800 p-5 rounded-2xl shadow-xl backdrop-blur-md text-left space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-sans font-bold text-white text-sm">Learning Syllabus</h3>
                  <p className="text-slate-400 text-[10px] mt-0.5">Track Roadmap targets.</p>
                </div>
                
                <button
                  id="btn-dash-roadmap"
                  onClick={() => setActiveTab("roadmap")}
                  className="px-2 py-1 bg-indigo-600/10 hover:bg-indigo-600/20 border border-indigo-500/25 transition-colors rounded text-[9px] font-bold text-indigo-400 shrink-0 cursor-pointer"
                >
                  Manage milestones
                </button>
              </div>

              {user.roadmap ? (
                <div id="dash-roadmap-progress-widget" className="space-y-3 font-sans pt-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-semibold text-slate-300">Curricula completion status</span>
                    <span className="font-bold text-indigo-400">{user.roadmap.progress}%</span>
                  </div>
                  <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
                    <div className="bg-indigo-500 h-full rounded-full transition-all duration-550" style={{ width: `${user.roadmap.progress}%` }} />
                  </div>
                </div>
              ) : (
                <div className="py-4 text-center border border-dashed border-slate-800 rounded-xl text-[11px] text-slate-500">
                  <span>No active syllabus compiled yet. Select Gaps tab to build milestones.</span>
                </div>
              )}
            </div>

          </div>

        </div>

      </div>
    );
  };

  return (
    <div className="h-screen w-full bg-[#020617] text-slate-300 font-sans antialiased overflow-hidden flex flex-col lg:flex-row">
      {user ? (
        <>
          {/* Sidebar */}
          <Navigation 
            activeTab={activeTab} 
            setActiveTab={setActiveTab} 
            user={user} 
            onLogout={handleLogout}
            onOpenChat={() => setIsChatOpen(true)}
          />

          {/* Main workspace container */}
          <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
            {/* Top workspace stage header (inside main view) */}
            <header className="h-16 border-b border-slate-800/80 bg-[#0F172A]/90 flex items-center justify-between px-6 shrink-0 z-10 backdrop-blur-md">
              <div className="flex items-center gap-4">
                <h1 className="text-sm sm:text-base font-bold text-white capitalize tracking-tight font-sans">
                  {activeTab === "dashboard" ? "Career cockpit Overview" : activeTab.replace("-", " ") + " Workspace"}
                </h1>
                <span className="hidden sm:inline-flex px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 text-[9px] font-mono font-bold uppercase tracking-widest border border-emerald-500/20">System synced</span>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="hidden sm:flex items-center gap-2.5">
                  <div className="text-right">
                    <p className="text-xs font-semibold text-white leading-none">{user.name}</p>
                    <p className="text-[9px] text-slate-400 font-mono tracking-widest uppercase mt-1">target: {user.targetRole || "AI Engineer"}</p>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-600/30 to-cyan-500/30 border border-indigo-500/30 flex items-center justify-center font-bold text-white text-xs">
                    {user.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()}
                  </div>
                </div>
                
                <button
                  id="btn-nav-logout"
                  onClick={handleLogout}
                  className="rounded-lg border border-slate-800 bg-slate-905 bg-slate-900/60 hover:bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-400 hover:text-white transition-all cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            </header>

            {/* Scrollable content area */}
            <main className="flex-1 overflow-y-auto bg-[#020617] p-4 sm:p-6 lg:p-8">
              {renderTabContent()}
            </main>
          </div>
        </>
      ) : (
        <main className="flex-1 overflow-y-auto h-full bg-[#020617]">
          <Hero onLogin={handleLogin} isLoading={isLoading} />
        </main>
      )}

      {/* Persistent AI chat drawer assistant */}
      {user && (
        <Chatbot 
          user={user} 
          isOpen={isChatOpen} 
          onClose={() => setIsChatOpen(false)} 
        />
      )}

      {/* Mini quick-launch assistant trigger button */}
      {user && !isChatOpen && (
        <button
          id="btn-dash-quick-chat"
          onClick={() => setIsChatOpen(true)}
          className="fixed bottom-6 right-6 z-40 bg-gradient-to-tr from-indigo-600 to-cyan-500 hover:brightness-110 shadow-lg shadow-indigo-500/20 text-white h-12 w-12 rounded-full flex items-center justify-center transition-all hover:scale-105 active:scale-95 cursor-pointer"
          title="Toggle Assistant"
        >
          <Sparkles className="h-5 w-5 text-white animate-pulse" />
        </button>
      )}

    </div>
  );
}
