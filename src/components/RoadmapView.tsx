import { useState, useEffect } from "react";
import { 
  Map, Cpu, CheckCircle2, Circle, Flame, Trophy, TrendingUp, 
  AlertTriangle, Briefcase, DollarSign, Clock, Building, Sparkles, HelpCircle,
  RefreshCw
} from "lucide-react";
import { User, CareerRoadmap } from "../types";

interface RoadmapProps {
  user: User;
  onUpdateUser: (updatedUser: User) => void;
}

interface CareerPrediction {
  role: string;
  timeNeeded: string;
  difficultyLevel: string;
  salaryPotential: number;
  demandLevel: string;
  requiredSkillsRoadmap: string[];
  potentialCompanies: string[];
  industryInsight: string;
}

interface MarketIntelligence {
  trending: string[];
  declining: string[];
  highDemand: string[];
}

export default function RoadmapView({ user, onUpdateUser }: RoadmapProps) {
  const [targetRole, setTargetRole] = useState(user.targetRole || "Full Stack AI Engineer");
  const [mode, setMode] = useState<"Fast Track" | "Balanced" | "Intensive">("Balanced");
  const [isCompiling, setIsCompiling] = useState(false);
  const [activeTab, setActiveTab] = useState<"syllabus" | "predictor" | "intelligence">("syllabus");

  // Predictor state
  const [predictRole, setPredictRole] = useState("AI Developer / Solution Architect");
  const [isPredicting, setIsPredicting] = useState(false);
  const [prediction, setPrediction] = useState<CareerPrediction | null>(null);

  // Market Intelligence state
  const [marketIntel, setMarketIntel] = useState<MarketIntelligence | null>(null);
  const [isLoadingIntel, setIsLoadingIntel] = useState(false);

  // Fetch initial market intelligence
  useEffect(() => {
    if (activeTab === "intelligence" && !marketIntel) {
      fetchMarketIntelligence();
    }
  }, [activeTab]);

  const fetchMarketIntelligence = async () => {
    setIsLoadingIntel(true);
    try {
      const res = await fetch("/api/skills/market-intelligence");
      if (res.ok) {
        const data = await res.json();
        setMarketIntel(data);
      }
    } catch (e) {
      console.error("Failed to load skills market intelligence parameters", e);
    } finally {
      setIsLoadingIntel(false);
    }
  };

  const handlePredict = async () => {
    setIsPredicting(true);
    try {
      const res = await fetch("/api/career/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          targetRole: predictRole
        })
      });
      if (res.ok) {
        const data = await res.json();
        setPrediction(data);
      }
    } catch (e) {
      console.error("Failed compiling career trajectory output", e);
    } finally {
      setIsPredicting(false);
    }
  };

  const handleGenerate = async () => {
    setIsCompiling(true);
    try {
      const response = await fetch("/api/roadmap/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          targetRole,
          mode
        })
      });

      if (!response.ok) {
        throw new Error("Failed to compile roadmap");
      }

      const data = await response.json();
      const updatedUser: User = {
        ...user,
        targetRole,
        roadmap: data.roadmap
      };
      onUpdateUser(updatedUser);
    } catch (e) {
      console.error(e);
    } finally {
      setIsCompiling(false);
    }
  };

  const handleToggleTask = async (taskId: string, completed: boolean) => {
    try {
      const response = await fetch("/api/roadmap/task/toggle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          taskId,
          completed
        })
      });

      if (response.ok) {
        const data = await response.json();
        
        if (user.roadmap) {
          const updatedWeeks = user.roadmap.weeks.map(week => {
            const updatedTasks = week.tasks.map(task => {
              if (task.id === taskId) {
                return { ...task, completed };
              }
              return task;
            });
            return { ...week, tasks: updatedTasks };
          });

          const updatedUser: User = {
            ...user,
            xp: data.xp,
            learningHours: data.learningHours,
            roadmap: {
              ...user.roadmap,
              progress: data.progress,
              weeks: updatedWeeks
            }
          };
          onUpdateUser(updatedUser);
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const roadmap: CareerRoadmap | undefined = user.roadmap;

  return (
    <div id="career-roadmap-module" className="space-y-6">
      {/* Header Details */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-slate-800 pb-4 gap-4 text-left">
        <div>
          <h1 className="font-sans font-extrabold text-2xl tracking-tight text-white mb-1">Career Roadmap</h1>
          <p className="text-slate-400 text-xs text-left">Establish curriculum checkpoints, verify user continuous educational checkboxes, and query market calibration stats.</p>
        </div>
        
        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-1.5 rounded-full bg-amber-500/10 px-3 py-1.5 text-amber-400 border border-amber-500/20">
            <Flame className="h-4 w-4 fill-amber-400 animate-pulse" />
            <span className="text-xs font-bold">Streak: {user.streak}d</span>
          </div>
        </div>
      </div>

      {/* Navigation Subtabs */}
      <div className="flex border-b border-slate-800 gap-1.5 pb-0.5 text-left font-sans">
        <button
          onClick={() => setActiveTab("syllabus")}
          className={`px-4 py-2 text-xs font-semibold rounded-t-xl border-b-2 transition-all cursor-pointer ${
            activeTab === "syllabus"
              ? "border-indigo-500 text-white bg-indigo-550/5"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          🎓 Syllabus Checkpoints
        </button>
        <button
          onClick={() => setActiveTab("predictor")}
          className={`px-4 py-2 text-xs font-semibold rounded-t-xl border-b-2 transition-all cursor-pointer ${
            activeTab === "predictor"
              ? "border-indigo-500 text-white bg-indigo-550/5"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          🔮 AI Career Path Predictor
        </button>
        <button
          onClick={() => {
            setActiveTab("intelligence");
            fetchMarketIntelligence();
          }}
          className={`px-4 py-2 text-xs font-semibold rounded-t-xl border-b-2 transition-all cursor-pointer ${
            activeTab === "intelligence"
              ? "border-indigo-500 text-white bg-indigo-550/5"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          ⚡ Global Competency Pulse
        </button>
      </div>

      {/* RENDER ACTIVE TAB */}
      <div className="text-left">
        
        {/* TAB 1: SYLLABUS CHECKPOINTS */}
        {activeTab === "syllabus" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
            {/* Left Setup Column */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-[#0F172A]/70 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4 backdrop-blur-md">
                <h3 className="font-sans font-semibold text-white tracking-tight border-b border-slate-850 pb-2 text-sm flex items-center gap-1.5">
                  <Cpu className="h-4 w-4 text-indigo-400" />
                  <span>Interactive Setup</span>
                </h3>
                
                <div className="space-y-1.5">
                  <label htmlFor="roadmap-target-role" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Target Job Role</label>
                  <input
                    id="roadmap-target-role"
                    type="text"
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    placeholder="e.g. Full Stack AI Engineer"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 placeholder-slate-705"
                  />
                </div>

                {/* Mode selection group */}
                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Training Velocity</span>
                  <div className="grid grid-cols-1 gap-2">
                    {[
                      { id: "Fast Track", desc: "Short milestones, high prep speed." },
                      { id: "Balanced", desc: "Standard checkpoints & homework hours." },
                      { id: "Intensive", desc: "Complete syllabus immersion, rich labs." }
                    ].map((mOption) => (
                      <button
                        key={mOption.id}
                        onClick={() => setMode(mOption.id as any)}
                        className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
                          mode === mOption.id
                            ? "border-indigo-500 bg-indigo-600/10"
                            : "border-slate-800 hover:bg-slate-900/60"
                        }`}
                      >
                        <p className={`text-xs font-bold ${mode === mOption.id ? "text-indigo-400" : "text-slate-100"}`}>{mOption.id}</p>
                        <p className="text-[10px] text-slate-450 mt-0.5 leading-tight">{mOption.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  id="btn-rebuild-roadmap"
                  onClick={handleGenerate}
                  disabled={isCompiling}
                  className="w-full py-3 bg-indigo-650 hover:bg-indigo-600 disabled:bg-slate-800 transition-colors rounded-xl font-bold text-xs uppercase tracking-wider text-white flex items-center justify-center gap-1.5 shadow-lg shadow-indigo-500/15 cursor-pointer hover:shadow-indigo-500/20"
                >
                  <Map className={`h-4 w-4 ${isCompiling ? "animate-spin" : ""}`} />
                  <span>{isCompiling ? "Compiling Syllabus..." : "Generate AI Learning Plan"}</span>
                </button>
              </div>
            </div>

            {/* Right Side Syllabus List */}
            <div className="lg:col-span-8">
              {!roadmap ? (
                <div className="bg-[#0F172A]/40 border-2 border-dashed border-slate-800 rounded-2xl p-12 text-center flex flex-col items-center justify-center min-h-[400px]">
                  <div className="h-12 w-12 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500 mb-4">
                    <Map className="h-6 w-6" />
                  </div>
                  <h3 className="font-sans font-bold text-white text-base">Plan Not Yet Initiated</h3>
                  <p className="text-slate-400 text-xs max-w-sm mt-1">Select your desired career roadmap criteria from the parameters workspace and model a week-by-week curriculum complete with daily task markers.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Progress Panel */}
                  <div className="bg-[#0F172A]/70 border border-slate-800 rounded-2xl p-5 shadow-lg flex flex-col md:flex-row justify-between items-center gap-4 backdrop-blur-md">
                    <div className="text-left font-sans">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Active Target syllabus</span>
                      <h3 className="text-base font-bold text-white mt-0.5">{roadmap.targetRole}</h3>
                      <p className="text-slate-400 text-xs mt-1">Aligned config: <span className="font-bold text-indigo-400 uppercase font-mono">{roadmap.mode || "Balanced"}</span> track pacing.</p>
                    </div>

                    <div className="flex items-center gap-4 min-w-[180px] w-full md:w-auto shrink-0 justify-end">
                      <div className="w-full md:w-36 text-right">
                        <span className="text-[11px] font-bold text-slate-400">Syllabus Progress</span>
                        <div className="mt-1 bg-slate-950 h-1.5 rounded-full overflow-hidden border border-slate-850">
                          <div className="bg-gradient-to-r from-indigo-500 to-cyan-400 h-full rounded-full transition-all duration-550" style={{ width: `${roadmap.progress}%` }} />
                        </div>
                      </div>
                      <span className="text-xl font-black text-white">{roadmap.progress}%</span>
                    </div>
                  </div>

                  {/* Weeks list */}
                  <div className="loadingContainer space-y-4 font-sans">
                    {roadmap.weeks.map((week, idx) => (
                      <div key={week.weekNumber} className="bg-[#0F172A]/70 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4 text-left">
                        
                        <div className="flex justify-between items-center border-b border-slate-850 pb-3">
                          <div className="flex items-center gap-2">
                            <span className="flex h-7 w-7 items-center justify-center rounded bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold">W{week.weekNumber}</span>
                            <h4 className="font-sans font-bold text-white text-sm">{week.title}</h4>
                          </div>
                          <span className="text-[9px] uppercase font-mono font-bold tracking-widest text-slate-500">Curriculum Milestone {idx + 1}</span>
                        </div>

                        <div className="divide-y divide-slate-850">
                          {week.tasks.map((task) => (
                            <div key={task.id} className="flex justify-between items-start py-3 group gap-3 text-left">
                              <div className="flex gap-3 items-start flex-1">
                                <button
                                  onClick={() => handleToggleTask(task.id, !task.completed)}
                                  className="text-slate-500 hover:text-indigo-400 transition-colors mt-0.5 cursor-pointer shrink-0"
                                >
                                  {task.completed ? (
                                    <CheckCircle2 className="h-5 w-5 text-emerald-400 fill-emerald-500/10 animate-fade-in" />
                                  ) : (
                                    <Circle className="h-5 w-5 text-slate-600 hover:text-indigo-400" />
                                  )}
                                </button>
                                
                                <div>
                                  <p className={`text-xs font-semibold leading-relaxed ${task.completed ? "text-slate-500 line-through" : "text-white"}`}>{task.title}</p>
                                  <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{task.description}</p>
                                  
                                  <div className="flex items-center gap-2 mt-2">
                                    <span className="bg-slate-900 border border-slate-800 text-slate-400 px-1.5 py-0.5 text-[9px] font-mono font-bold uppercase rounded">{task.category}</span>
                                    <span className="text-[9px] text-slate-500 font-medium font-mono">⏳ {task.timeEstimate}</span>
                                  </div>
                                </div>
                              </div>

                              <div className="text-right shrink-0">
                                <span className={`inline-flex items-center gap-0.5 px-2 py-0.5 text-[9px] font-bold rounded-lg ${task.completed ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/10" : "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20"}`}>
                                  <Trophy className="h-2.5 w-2.5" />
                                  <span>{task.completed ? "CLAIMED" : "+150 XP"}</span>
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>

                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: AI CAREER PATH PREDICTOR */}
        {activeTab === "predictor" && (
          <div className="space-y-6 animate-fade-in font-sans">
            <div className="bg-[#0F172A]/70 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
              <h3 className="font-sans font-semibold text-white text-sm border-b border-slate-850 pb-2 flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-indigo-400" />
                <span>AI Prediction Sandbox</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                <div className="md:col-span-8 space-y-1.5">
                  <label htmlFor="predictor-target-role" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Input Desired Target Position</label>
                  <input
                    id="predictor-target-role"
                    type="text"
                    value={predictRole}
                    onChange={(e) => setPredictRole(e.target.value)}
                    placeholder="e.g. Chief AI Architect / ML Ops Engineer"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div className="md:col-span-4">
                  <button
                    onClick={handlePredict}
                    disabled={isPredicting}
                    className="w-full py-2.5 bg-indigo-650 hover:bg-indigo-600 disabled:bg-slate-805 disabled:bg-slate-800 transition-all rounded-xl font-bold text-xs uppercase tracking-wider text-white flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-indigo-500/10"
                  >
                    <Sparkles className={`h-4 w-4 ${isPredicting ? "animate-spin" : ""}`} />
                    <span>{isPredicting ? "Analyzing Trajectory..." : "Predict Career Milestones"}</span>
                  </button>
                </div>
              </div>

              {prediction ? (
                <div className="pt-4 grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
                  
                  {/* Left stats card */}
                  <div className="lg:col-span-5 space-y-4 bg-slate-950/40 border border-slate-850 rounded-2xl p-4">
                    
                    <div>
                      <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block">Role Target Candidate</span>
                      <h4 className="text-base font-extrabold text-white">{prediction.role}</h4>
                    </div>

                    <div className="grid grid-cols-2 gap-4 py-2 border-y border-slate-850/80">
                      
                      <div className="space-y-0.5">
                        <span className="text-[9px] text-slate-450 uppercase font-bold flex items-center gap-1 text-slate-400">
                          <Clock className="h-3 w-3 text-indigo-400" />
                          <span>Timeline Needed</span>
                        </span>
                        <p className="text-white text-xs font-black font-mono">{prediction.timeNeeded}</p>
                      </div>

                      <div className="space-y-0.5">
                        <span className="text-[9px] text-slate-450 uppercase font-bold flex items-center gap-1 text-slate-400">
                          <DollarSign className="h-3 w-3 text-emerald-400" />
                          <span>Salary Baseline</span>
                        </span>
                        <p className="text-white text-xs font-black font-mono">${(prediction.salaryPotential || 120000).toLocaleString()}+</p>
                      </div>

                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-4.5 text-slate-300">Path Transition Difficulty</span>
                        <span className="font-mono text-amber-400 font-bold">{prediction.difficultyLevel}</span>
                      </div>
                      <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden border border-slate-800">
                        <div 
                          className={`h-full ${prediction.difficultyLevel.toLowerCase().includes("high") || prediction.difficultyLevel.toLowerCase().includes("expert") ? "bg-amber-500" : "bg-indigo-500"}`} 
                          style={{ width: prediction.difficultyLevel.toLowerCase().includes("expert") ? "95%" : prediction.difficultyLevel.toLowerCase().includes("high") ? "75%" : "45%" }} 
                        />
                      </div>
                    </div>

                    <div>
                      <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block">Active Market Demand</span>
                      <div className="inline-flex items-center gap-1.5 mt-1 bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-0.5 rounded text-[10px] font-mono text-emerald-400 font-bold">
                        <span>● {prediction.demandLevel} Demand</span>
                      </div>
                    </div>

                  </div>

                  {/* Right curriculum forecast & insights */}
                  <div className="lg:col-span-7 space-y-4">
                    {/* Industry Ins */}
                    <div className="bg-indigo-500/5 border border-indigo-500/15 rounded-xl p-4 text-left">
                      <span className="text-[10px] text-indigo-400 uppercase tracking-wider font-extrabold flex items-center gap-1">
                        <TrendingUp className="h-4 w-4" />
                        <span>AI Sector Taxonomy Forecast</span>
                      </span>
                      <p className="text-xs text-slate-300 leading-relaxed mt-2">{prediction.industryInsight}</p>
                    </div>

                    {/* Skill Checklist recommendations */}
                    <div className="bg-slate-950/40 border border-slate-850 rounded-xl p-4 text-left space-y-2">
                      <span className="text-[9px] text-slate-400 uppercase font-bold block border-b border-slate-850 pb-1">Primary Curriculum Clusters</span>
                      <ul className="space-y-1.5 mt-2 text-xs text-slate-300">
                        {prediction.requiredSkillsRoadmap.map((sk, i) => (
                          <li key={i} className="flex gap-2 items-center">
                            <span className="h-1.5 w-1.5 rounded bg-indigo-500" />
                            <span>{sk}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Companies hiring */}
                    <div className="bg-slate-950/40 border border-slate-850 rounded-xl p-4 text-left space-y-2">
                      <span className="text-[9px] text-slate-450 uppercase font-bold block border-b border-slate-850 pb-1 flex items-center gap-1 text-slate-400">
                        <Building className="h-3.5 w-3.5" />
                        <span>Highly Aligned Enterprise Sectors</span>
                      </span>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {prediction.potentialCompanies.map((c, i) => (
                          <span key={i} className="px-2 py-0.5 bg-slate-900 border border-slate-800 text-slate-300 rounded text-[10px] font-mono">
                            {c}
                          </span>
                        ))}
                      </div>
                    </div>

                  </div>

                </div>
              ) : (
                <div className="border border-dashed border-slate-800 rounded-xl p-8 text-center text-slate-450 text-xs">
                  <p className="text-slate-400">Target role predictive model is clean. Press "Predict Career Milestones" to model trajectory estimates.</p>
                </div>
              )}

            </div>
          </div>
        )}

        {/* TAB 3: GLOBAL COMPETENCY PULSE */}
        {activeTab === "intelligence" && (
          <div className="space-y-6 animate-fade-in font-sans">
            <div className="bg-[#0F172A]/70 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
              
              <div className="flex justify-between items-center border-b border-slate-850 pb-2">
                <h3 className="font-semibold text-white text-sm flex items-center gap-1.5">
                  <TrendingUp className="h-4 w-4 text-indigo-400" />
                  <span>Interactive Competency Pulse Insights</span>
                </h3>
                <button
                  onClick={fetchMarketIntelligence}
                  disabled={isLoadingIntel}
                  className="p-1 text-slate-400 hover:text-white transition-colors cursor-pointer"
                  title="Reload Market Pulse Data"
                >
                  <RefreshCw className={`h-4.5 w-4.5 ${isLoadingIntel ? "animate-spin" : ""}`} />
                </button>
              </div>

              {isLoadingIntel ? (
                <div className="py-20 text-center font-mono text-xs text-indigo-400 font-bold animate-pulse">
                  VECTORING MARKET INSIGHTS FROM API ENDPOINTS...
                </div>
              ) : marketIntel ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
                  
                  {/* Trending Skills */}
                  <div className="space-y-3 bg-[#0F172A]/90 border border-indigo-500/20 rounded-2xl p-4 shadow shadow-indigo-500/5">
                    <span className="text-[10px] font-extrabold text-indigo-400 uppercase tracking-widest flex items-center gap-1 border-b border-indigo-550/10 pb-1.5">
                      <Sparkles className="h-3.5 w-3.5 text-indigo-400 animate-pulse" />
                      <span>Surging Competencies</span>
                    </span>
                    <div className="space-y-2">
                      {marketIntel.trending.map((trend, i) => (
                        <div key={i} className="flex gap-2 items-center bg-slate-950/45 border border-slate-850 rounded-xl p-2.5 hover:border-slate-800 transition-colors">
                          <span className="text-xs text-slate-100 leading-normal">{trend}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Declining Skills */}
                  <div className="space-y-3 bg-[#0F172A]/90 border border-red-500/10 rounded-2xl p-4 shadow shadow-red-500/5">
                    <span className="text-[10px] font-extrabold text-red-400/90 uppercase tracking-widest flex items-center gap-1 border-b border-red-550/10 pb-1.5">
                      <AlertTriangle className="h-3.5 w-3.5 text-red-400" />
                      <span>Receding Technology Gaps</span>
                    </span>
                    <div className="space-y-2">
                      {marketIntel.declining.map((dec, i) => (
                        <div key={i} className="flex gap-2 items-center bg-slate-950/45 border border-slate-850 rounded-xl p-2.5">
                          <span className="text-xs text-slate-400 leading-normal line-through decoration-red-500/30">{dec}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* High Demand Standard */}
                  <div className="space-y-3 bg-[#0F172A]/90 border border-emerald-500/10 rounded-2xl p-4 shadow shadow-emerald-500/5">
                    <span className="text-[10px] font-extrabold text-emerald-400 uppercase tracking-widest flex items-center gap-1 border-b border-emerald-500/10 pb-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                      <span>Priority Career Filters</span>
                    </span>
                    <div className="space-y-2">
                      {marketIntel.highDemand.map((hi, i) => (
                        <div key={i} className="flex gap-2 items-center bg-slate-950/45 border border-slate-850 rounded-xl p-2.5 hover:border-emerald-500/20 transition-colors">
                          <span className="text-xs text-slate-200 leading-normal flex-1">{hi}</span>
                          <span className="text-[8px] font-extrabold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded uppercase font-mono">High</span>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              ) : (
                <div className="py-20 text-center text-slate-450 italic">
                  Competency pulse endpoints are currently silent.
                </div>
              )}

              <p className="text-[10px] text-slate-400 font-sans leading-relaxed pt-2">
                * Our Career operating system compiles and crawls millions of technological resumes, jobs, and candidate transcripts weekly. Ensure your core competencies are continually synced to Surging or High Demand standards on your optimization profile.
              </p>

            </div>
          </div>
        )}

      </div>

    </div>
  );
}
