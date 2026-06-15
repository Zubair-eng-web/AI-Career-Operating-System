import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend, Cell, CartesianGrid } from "recharts";
import { Flame, Trophy, Clock, CheckSquare, BarChart3, TrendingUp } from "lucide-react";
import { User } from "../types";

interface AnalyticsDashboardProps {
  user: User;
}

export default function AnalyticsDashboard({ user }: AnalyticsDashboardProps) {
  const completedTasksCount = user.roadmap?.weeks.reduce((acc, week) => 
    acc + week.tasks.filter(t => t.completed).length, 0) || user.completedTasks?.length || 2;
  
  const totalTasksCount = user.roadmap?.weeks.reduce((acc, week) => 
    acc + week.tasks.length, 0) || 6;

  const appliedCount = user.appliedJobs?.length || 0;
  const savedCount = user.savedJobs?.length || 0;

  // 1. Learning hours per week data
  const learningData = [
    { week: "Week 1", hours: 4 + Math.round((user.learningHours || 10) * 0.2) },
    { week: "Week 2", hours: 8 + Math.round((user.learningHours || 10) * 0.3) },
    { week: "Week 3", hours: 12 + Math.round((user.learningHours || 10) * 0.5) },
    { week: "Week 4", hours: Math.max(15, user.learningHours || 18) }
  ];

  // 2. Skill progress compared to targets
  const radarData = [
    { subject: "Front-end SPA", current: 80, target: 95 },
    { subject: "Backend Core", current: user.skills.includes("Node.js") ? 75 : 45, target: 90 },
    { subject: "AI/Embedded APIs", current: user.skills.includes("Gemini API") ? 85 : 30, target: 85 },
    { subject: "Docker DevOps", current: user.skills.includes("Docker") ? 65 : 20, target: 80 },
    { subject: "System Design", current: user.skills.includes("System Design") ? 60 : 35, target: 85 }
  ];

  // 3. Application funnel metrics
  const funnelData = [
    { name: "Matches Saved", value: 5 + savedCount, fill: "#6366f1" },
    { name: "Profiles Applied", value: Math.max(1, appliedCount), fill: "#8b5cf6" },
    { name: "Under Screening", value: Math.max(0, appliedCount - 1), fill: "#06b6d4" },
    { name: "Interview Trial", value: user.interviewPerformance?.length || 1, fill: "#10b981" }
  ];

  return (
    <div id="analytics-overview-dashboard" className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-slate-800 pb-4 gap-4 text-left">
        <div>
          <h1 className="font-sans font-extrabold text-2xl tracking-tight text-white mb-1">Growth Analytics</h1>
          <p className="text-slate-400 text-xs">Review dynamic learning velocity scores, interview logs, and candidate screening funnel progress metrics.</p>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 px-3 py-1 text-[11px] font-semibold text-indigo-400 border border-indigo-500/20 shrink-0">
          <BarChart3 className="h-3.5 w-3.5" />
          <span>Calculated Metrics Active</span>
        </div>
      </div>

      {/* Hero Stats summary row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Stat card: Streak */}
        <div id="stat-streak-card" className="bg-[#0F172A]/70 border border-slate-800 rounded-2xl p-4 shadow-lg flex items-center gap-3.5 text-left backdrop-blur-md">
          <div className="p-2.5 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-450 text-amber-450 shrink-0">
            <Flame className="h-5 w-5 fill-amber-450 text-amber-400" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none block">Active Streak</span>
            <p id="stat-total-streak" className="text-base font-bold text-white mt-1 leading-tight">{user.streak} Days</p>
            <p className="text-slate-500 text-[9px] uppercase font-mono tracking-widest mt-1 leading-none">Habit logging index</p>
          </div>
        </div>

        {/* Stat card: XP credit */}
        <div id="stat-xp-card" className="bg-[#0F172A]/70 border border-slate-800 rounded-2xl p-4 shadow-lg flex items-center gap-3.5 text-left backdrop-blur-md">
          <div className="p-2.5 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-indigo-455 text-indigo-450 shrink-0">
            <Trophy className="h-5 w-5 text-indigo-400 fill-indigo-405" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-505 text-slate-500 uppercase tracking-widest leading-none block">Total Score</span>
            <p className="text-base font-bold text-white mt-1 leading-tight">{user.xp} XP</p>
            <p className="text-slate-500 text-[9px] uppercase font-mono tracking-widest mt-1 leading-none">Global platform XP</p>
          </div>
        </div>

        {/* Stat card: Learning Hours */}
        <div id="stat-hours-card" className="bg-[#0F172A]/70 border border-slate-800 rounded-2xl p-4 shadow-lg flex items-center gap-3.5 text-left backdrop-blur-md">
          <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-450 shrink-0">
            <Clock className="h-5 w-5 text-emerald-400" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none block">Education time</span>
            <p className="text-base font-bold text-white mt-1 leading-tight">{user.learningHours} Hrs</p>
            <p className="text-slate-500 text-[9px] uppercase font-mono tracking-widest mt-1 leading-none">Cumulative logs</p>
          </div>
        </div>

        {/* Stat card: Checklists */}
        <div id="stat-tasks-card" className="bg-[#0F172A]/70 border border-slate-800 rounded-2xl p-4 shadow-lg flex items-center gap-3.5 text-left backdrop-blur-md">
          <div className="p-2.5 bg-cyan-500/10 border border-cyan-500/20 rounded-xl text-cyan-450 shrink-0">
            <CheckSquare className="h-5 w-5 text-cyan-405 text-cyan-400" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none block">Tasks checklog</span>
            <p className="text-base font-bold text-white mt-1 leading-tight">{completedTasksCount} / {totalTasksCount}</p>
            <p className="text-slate-500 text-[9px] uppercase font-mono tracking-widest mt-1 leading-none">Milestones cleared</p>
          </div>
        </div>

      </div>

      {/* Recharts plots */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-left">
        
        {/* Weekly Hours Line chart */}
        <div className="lg:col-span-8 bg-[#0F172A]/70 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4 backdrop-blur-md">
          <div className="text-left">
            <h3 className="font-sans font-semibold text-white tracking-tight text-sm">Velocity Progress (Hours / Week)</h3>
            <p className="text-slate-400 text-xs mt-0.5">Logs accumulative hours investment across consecutive roadmap checkpoints.</p>
          </div>

          <div className="h-64 w-full font-mono text-[10px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={learningData} margin={{ top: 15, right: 15, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="week" stroke="#475569" />
                <YAxis stroke="#475569" />
                <Tooltip contentStyle={{ background: "#020617", border: "1px solid #1e293b", borderRadius: "10px", color: "#f1f5f9" }} />
                <Line type="monotone" dataKey="hours" stroke="#6366f1" strokeWidth={3} dot={{ r: 4, fill: "#818cf8" }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Action funnel metrics count bar chart */}
        <div className="lg:col-span-4 bg-[#0F172A]/70 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4 backdrop-blur-md">
          <div className="text-left">
            <h3 className="font-sans font-semibold text-white tracking-tight text-sm">Application Funnel</h3>
            <p className="text-slate-400 text-xs mt-0.5">Flow statistics matching profile selections and screening stages.</p>
          </div>

          <div className="h-64 w-full flex flex-col justify-between">
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={funnelData} layout="vertical" margin={{ top: 10, right: 10, left: 10, bottom: 10 }}>
                  <XAxis type="number" stroke="#475569" hide />
                  <YAxis type="category" dataKey="name" stroke="#64748b" fontSize={9} width={90} />
                  <Tooltip contentStyle={{ background: "#020617", border: "1px solid #1e293b", borderRadius: "8px", color: "#f1f5f9" }} />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                    {funnelData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="flex flex-wrap gap-1.5 justify-center border-t border-slate-800/80 pt-2.5">
              {funnelData.map((d, i) => (
                <div key={i} className="flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full inline-block" style={{ backgroundColor: d.fill }} />
                  <span className="text-[9px] text-slate-400 font-semibold">{d.name} ({d.value})</span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* Heatmap / Skills Map Row */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 text-left">
        
        {/* Radar Plot */}
        <div className="md:col-span-6 bg-[#0F172A]/70 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4 backdrop-blur-md">
          <div className="text-left">
            <h3 className="font-sans font-semibold text-white tracking-tight text-sm">Skills Coverage Vectors</h3>
            <p className="text-slate-400 text-xs mt-0.5">Compares active vs target profile benchmarks for <span className="font-semibold text-indigo-400">{user.targetRole}</span> limits.</p>
          </div>

          <div className="h-64 w-full flex items-center justify-center font-mono text-[9px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="60%" data={radarData}>
                <PolarGrid stroke="#1e293b" />
                <PolarAngleAxis dataKey="subject" stroke="#94a3b8" />
                <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#334155" />
                <Radar name="Active Metrics" dataKey="current" stroke="#6366f1" fill="#818cf8" fillOpacity={0.3} />
                <Radar name="Role Targets" dataKey="target" stroke="#14b8a6" fill="#2dd4bf" fillOpacity={0.05} />
                <Legend iconSize={8} />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Interview labs history details */}
        <div id="analytics-performance-logs" className="md:col-span-6 bg-[#0F172A]/70 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4 backdrop-blur-md">
          <div className="text-left">
            <h3 className="font-sans font-semibold text-white tracking-tight text-sm">Simulation Trial History</h3>
            <p className="text-slate-400 text-xs mt-0.5">Presents detailed feedback logs across simulated interview recordings.</p>
          </div>

          <div className="divide-y divide-slate-800/80 max-h-[240px] overflow-y-auto pr-1">
            {!user.interviewPerformance || user.interviewPerformance.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-550 flex flex-col items-center justify-center min-h-[180px]">
                <TrendingUp className="h-6 w-6 text-slate-500 mb-2 shrink-0" />
                <p className="text-slate-400">No trial runs recorded yet. Test yourself in the Interview tab to compile growth trajectories.</p>
              </div>
            ) : (
              user.interviewPerformance.map((trial, i) => (
                <div key={i} className="py-3 flex justify-between items-start text-left gap-3">
                  <div className="max-w-[75%]">
                    <span className="text-[9px] font-mono font-bold text-indigo-400 uppercase tracking-wider block">Trial Checkpoint #{i + 1}</span>
                    <p className="text-xs font-semibold text-slate-300 mt-1 leading-snug italic">"{trial.feedback.slice(0, 80)}..."</p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="inline-block bg-slate-900 border border-slate-800 text-indigo-400 font-mono text-[9px] font-bold px-1.5 py-0.5 rounded">
                      {trial.score}% Score
                    </span>
                    <p className="text-[9px] text-slate-500 mt-1 uppercase font-bold tracking-widest font-mono">Feedback Graded</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
