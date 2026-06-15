import { Briefcase, FileText, Map, Award, TrendingUp, Settings, MessageSquare, Shield, Milestone, Flame, Trophy } from "lucide-react";
import { User } from "../types";

interface NavigationProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  user: User | null;
  onLogout: () => void;
  onOpenChat: () => void;
}

export default function Navigation({ activeTab, setActiveTab, user, onLogout, onOpenChat }: NavigationProps) {
  if (!user) return null;

  // Calculate Level based on XP
  const xp = user.xp || 100;
  const currentLevel = Math.floor(xp / 1000) + 1;
  const nextLevelXp = currentLevel * 1000;
  const currentLevelBaseXp = (currentLevel - 1) * 1000;
  const levelProgress = Math.min(100, Math.round(((xp - currentLevelBaseXp) / 1000) * 100));

  const tabs = [
    { id: "dashboard", label: "Dashboard", icon: Milestone },
    { id: "resume", label: "Resume AI", icon: FileText },
    { id: "roadmap", label: "Skill Gaps", icon: Map },
    { id: "interview", label: "Interview Lab", icon: Award },
    { id: "jobs", label: "Smart Jobs", icon: Briefcase },
    { id: "analytics", label: "Analytics", icon: TrendingUp },
    { id: "admin", label: "Admin Operations", icon: Shield },
  ];

  return (
    <>
      {/* Desktop Sidebar Navigation (lg and up) */}
      <aside 
        id="desktop-sidebar-nav" 
        className="hidden lg:flex w-64 bg-[#0F172A] border-r border-slate-800 flex-col p-6 text-left shrink-0 h-full"
      >
        {/* Brand / Logo */}
        <div 
          className="flex items-center gap-3 mb-10 cursor-pointer" 
          onClick={() => setActiveTab("dashboard")}
        >
          <div className="w-8 h-8 bg-gradient-to-tr from-indigo-600 to-cyan-400 rounded-lg shadow-lg shadow-indigo-500/20 flex items-center justify-center shrink-0">
            <Trophy className="h-4.5 w-4.5 text-white" />
          </div>
          <div>
            <span className="font-bold text-white tracking-tight text-xl italic block">CareerOS</span>
            <span className="text-[9px] text-slate-500 font-mono tracking-widest uppercase font-bold">continuous intelligence</span>
          </div>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 space-y-1.5 overflow-y-auto scrollbar-none">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`nav-tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all cursor-pointer font-sans text-xs ${
                  isActive
                    ? "bg-indigo-600/10 text-indigo-400 border-r-2 border-indigo-500 font-semibold"
                    : "text-slate-400 hover:bg-slate-800/50 hover:text-white"
                }`}
              >
                <Icon className={`h-4.5 w-4.5 ${isActive ? "text-indigo-400" : "opacity-60"}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Lower block: Streak, Level progression */}
        <div className="mt-auto space-y-4 pt-6 border-t border-slate-800/80">
          {/* Quick AI Advisor Assistant trigger */}
          <button
            id="btn-quick-coach"
            onClick={onOpenChat}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-indigo-500/10 transition-colors"
          >
            <MessageSquare className="h-4 w-4" />
            <span>AI Assistant</span>
          </button>

          {/* Level Progress meter block */}
          <div className="bg-slate-800/40 rounded-xl p-4 border border-slate-700/50">
            <div className="flex justify-between items-center text-xs mb-1">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold font-mono">Expert Level {currentLevel}</span>
              <span className="text-amber-400 font-bold flex items-center gap-0.5">
                <Flame className="h-3 w-3 fill-amber-400" />
                <span>{user.streak}d</span>
              </span>
            </div>
            <p className="text-xs text-white font-semibold">{user.xp} Total XP</p>
            <div className="w-full h-1.5 bg-slate-700 rounded-full mt-2.5 overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 transition-all duration-500" 
                style={{ width: `${levelProgress}%` }}
              />
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Top Navigation layout (renders below lg breakpoint) */}
      <nav 
        id="mobile-main-header" 
        className="lg:hidden w-full border-b border-slate-800 bg-[#0F172A] sticky top-0 z-40 px-4 py-3 text-left"
      >
        <div className="flex justify-between items-center mb-2">
          {/* Mobile brand header */}
          <div className="flex items-center gap-2" onClick={() => setActiveTab("dashboard")}>
            <div className="w-7 h-7 bg-gradient-to-tr from-indigo-600 to-cyan-400 rounded flex items-center justify-center">
              <Trophy className="h-3.5 w-3.5 text-white" />
            </div>
            <span className="font-bold text-white tracking-tight italic">CareerOS</span>
          </div>

          {/* Actions panel */}
          <div className="flex items-center gap-2">
            <button
              onClick={onOpenChat}
              className="p-1 px-2.5 bg-indigo-650 text-white rounded-lg text-[10px] font-mono font-bold uppercase flex items-center gap-1"
            >
              <MessageSquare className="h-3 w-3" />
              <span>Ask AI</span>
            </button>
            <div className="bg-slate-800 px-2 py-0.5 rounded text-[10px] font-bold text-amber-400 flex items-center gap-0.5">
              🔥 <span>{user.streak}d</span>
            </div>
          </div>
        </div>

        {/* Scrollable menu tabs */}
        <div className="flex scrollbar-none overflow-x-auto gap-1 pt-1.5">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-all ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/10"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}

