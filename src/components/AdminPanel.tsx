import { useState, useEffect } from "react";
import { Shield, Sparkles, RefreshCw, Layers, Users, Briefcase, Award } from "lucide-react";

interface AdminMetrics {
  metrics: {
    totalUsers: number;
    totalJobs: number;
    totalQuestions: number;
    totalPaths: number;
    totalApplications: number;
    totalLearningHours: number;
    averageAtsScore: number;
    averageStreak: number;
  };
  popularSkills: { name: string; count: number }[];
  usersSample: {
    id: string;
    name: string;
    email: string;
    title: string;
    xp: number;
    learningHours: number;
  }[];
}

export default function AdminPanel() {
  const [metrics, setMetrics] = useState<AdminMetrics | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetchMetrics();
  }, []);

  const fetchMetrics = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/admin/metrics");
      if (response.ok) {
        const data = await response.json();
        setMetrics(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div id="admin-management-module" className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-slate-800 pb-4 gap-4 text-left">
        <div>
          <h1 className="font-sans font-extrabold text-2xl tracking-tight text-white mb-1">Admin Operations</h1>
          <p className="text-slate-400 text-xs">Audit active platform deployments, monitor registered candidates, and study high-demand industry skill metrics.</p>
        </div>
        
        <button
          id="btn-refresh-admin"
          onClick={fetchMetrics}
          disabled={isLoading}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-800 text-xs font-bold uppercase tracking-wider text-indigo-400 px-3.5 py-2.5 shadow-lg shrink-0 cursor-pointer transition-all"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`} />
          <span>Sync Diagnostics</span>
        </button>
      </div>

      {!metrics ? (
        <div className="py-12 text-center text-xs text-slate-550 flex flex-col items-center justify-center min-h-[300px]">
          <RefreshCw className="h-6 w-6 text-indigo-400 animate-spin mb-2" />
          <p className="text-slate-400">Compiling real-time system metrics...</p>
        </div>
      ) : (
        <div className="space-y-6 text-left animate-fade-in">
          
          {/* Tally Cards Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Users stat */}
            <div id="admin-stat-users" className="bg-[#0F172A]/70 border border-slate-800 text-white rounded-2xl p-4 shadow-xl relative overflow-hidden flex items-center gap-3.5 backdrop-blur-md">
              <div className="p-2.5 bg-indigo-550 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-indigo-405 text-indigo-405 shrink-0">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none block">Total Users</span>
                <p className="text-xl font-bold mt-1 leading-none">{metrics.metrics.totalUsers}</p>
                <p className="text-[9px] text-[#818cf8] mt-1.5 font-mono uppercase font-bold tracking-widest leading-none">Candidates DB</p>
              </div>
            </div>

            {/* Jobs stat */}
            <div id="admin-stat-jobs" className="bg-[#0F172A]/70 border border-slate-800 text-white rounded-2xl p-4 shadow-xl relative overflow-hidden flex items-center gap-3.5 backdrop-blur-md">
              <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-405 text-emerald-400 shrink-0">
                <Briefcase className="h-5 w-5" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none block">Job Listings</span>
                <p className="text-xl font-bold mt-1 leading-none">{metrics.metrics.totalJobs}</p>
                <p className="text-[9px] text-emerald-400 mt-1.5 font-mono uppercase font-bold tracking-widest leading-none">Role Openings</p>
              </div>
            </div>

            {/* QA stat */}
            <div id="admin-stat-qa" className="bg-[#0F172A]/70 border border-slate-800 text-white rounded-2xl p-4 shadow-xl relative overflow-hidden flex items-center gap-3.5 backdrop-blur-md">
              <div className="p-2.5 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-405 text-amber-400 shrink-0">
                <Award className="h-5 w-5" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none block">Coach Scenarios</span>
                <p className="text-xl font-bold mt-1 leading-none">{metrics.metrics.totalQuestions}</p>
                <p className="text-[9px] text-amber-400 mt-1.5 font-mono uppercase font-bold tracking-widest leading-none">Seeded Topics</p>
              </div>
            </div>

            {/* Paths stat */}
            <div id="admin-stat-paths" className="bg-[#0F172A]/70 border border-slate-800 text-white rounded-2xl p-4 shadow-xl relative overflow-hidden flex items-center gap-3.5 backdrop-blur-md">
              <div className="p-2.5 bg-purple-500/10 border border-purple-500/20 rounded-xl text-purple-405 text-purple-450 shrink-0">
                <Layers className="h-5 w-5" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none block">Advisory Paths</span>
                <p className="text-xl font-bold mt-1 leading-none">{metrics.metrics.totalPaths}</p>
                <p className="text-[9px] text-purple-405 text-purple-400 mt-1.5 font-mono uppercase font-bold tracking-widest leading-none font-sans">Active Tracks</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-left">
            {/* Left side: Common target skill frequency */}
            <div className="lg:col-span-4 bg-[#0F172A]/70 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4 backdrop-blur-md">
              <div>
                <h3 className="font-sans font-semibold text-white tracking-tight text-sm">In-Demand Technology Stack</h3>
                <p className="text-slate-400 text-xs mt-0.5">Aggregates technical requirements counted across open role requisitions.</p>
              </div>

              <div className="space-y-3.5 pt-2">
                {metrics.popularSkills.map((sk) => (
                  <div key={sk.name} className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-slate-205 text-slate-300">{sk.name}</span>
                      <span className="font-mono text-indigo-400 font-bold text-[11px]">{sk.count} references</span>
                    </div>
                    {/* Visual tracker progress */}
                    <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden border border-slate-850">
                      <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${Math.min(100, Math.round((sk.count / 250) * 100))}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right side: Seeded Candidates table list */}
            <div className="lg:col-span-8 bg-[#0F172A]/70 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4 backdrop-blur-md">
              <div>
                <h3 className="font-sans font-semibold text-white tracking-tight text-sm">Seeded Candidate Directory (Top Logs)</h3>
                <p className="text-slate-400 text-xs mt-0.5">Exposes active professional models integrated into candidate multi-user diagnostics.</p>
              </div>

              {/* Data table */}
              <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/40">
                <table className="w-full table-auto text-left whitespace-nowrap text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-950/80 border-b border-slate-805 text-slate-400 font-bold uppercase tracking-wider font-mono text-[9px]">
                      <th className="px-4 py-3 text-slate-400">Candidate Name</th>
                      <th className="px-4 py-3 text-slate-400">Account Email</th>
                      <th className="px-4 py-3 text-slate-400">Operating Title</th>
                      <th className="px-4 py-3 text-right text-slate-400">Score Metrics</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-850/60 font-medium text-slate-300">
                    {metrics.usersSample.slice(0, 10).map((u) => (
                      <tr key={u.id} className="hover:bg-slate-900/40 transition-colors">
                        <td className="px-4 py-2.5 font-bold text-white max-w-[150px] truncate">{u.name}</td>
                        <td className="px-4 py-2.5 font-mono text-slate-405 text-slate-400 max-w-[200px] truncate">{u.email}</td>
                        <td className="px-4 py-2.5 text-indigo-400 max-w-[200px] truncate">{u.title}</td>
                        <td className="px-4 py-2.5 text-right font-mono font-bold text-[#f1f5f9]">{u.xp.toLocaleString()} XP</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
