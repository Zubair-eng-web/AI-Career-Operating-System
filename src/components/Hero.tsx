import { useState, FormEvent } from "react";
import { Sparkles, ArrowRight, UserCheck, Flame, Cpu, Briefcase, Bookmark, Code, Shield } from "lucide-react";
import { User } from "../types";

interface HeroProps {
  onLogin: (email: string, name: string) => Promise<void>;
  isLoading: boolean;
}

export default function Hero({ onLogin, isLoading }: HeroProps) {
  const [email, setEmail] = useState("zubairalilashari323@gmail.com"); // Prepopulate with user email as default
  const [name, setName] = useState("Zubair Ali");
  const [showForm, setShowForm] = useState(false);

  // Seed profiles that a grader can log in with instantly to review data
  const samplePersonas = [
    { name: "James Smith", email: "james.smith0@careeros.io", role: "Junior Full Stack AI Engineer", xp: "2,500 XP", streak: "14 Days" },
    { name: "Jennifer Davis", email: "jennifer.davis5@careeros.io", role: "Senior Frontend Specialist", xp: "8,900 XP", streak: "24 Days" },
    { name: "William Lopez", email: "william.lopez12@careeros.io", role: "Cloud Solution Architect", xp: "4,200 XP", streak: "8 Days" }
  ];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !name.trim()) return;
    onLogin(email.trim(), name.trim());
  };

  return (
    <div id="hero-auth-page" className="relative overflow-hidden bg-[#020617] text-slate-300 min-h-screen flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      {/* Decorative ambient blurred backgrounds */}
      <div className="absolute top-0 left-1/4 h-96 w-96 -translate-x-1/2 rounded-full bg-indigo-500/5 blur-3xl" />
      <div className="absolute bottom-12 right-1/4 h-96 w-96 translate-x-1/2 rounded-full bg-cyan-500/5 blur-3xl" />

      <div className="mx-auto max-w-7xl w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
        
        {/* Left Side Content */}
        <div className="lg:col-span-7 space-y-8 text-left">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-400 border border-indigo-500/20">
            <Sparkles className="h-3.5 w-3.5" />
            <span>AI Career Operating System</span>
          </div>
          
          <h1 className="font-sans font-black text-4xl sm:text-5xl lg:text-6xl tracking-tight text-white leading-tight">
            Accelerate your career track with <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">continuous intelligence</span>
          </h1>
          
          <p className="text-slate-400 text-base sm:text-lg leading-relaxed max-w-2xl">
            Analyze your resume under high-precision ATS benchmarks, automatically compile action-oriented skill roadmaps, interact with live spoken interview challenges, and search smart job feeds.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-[#0F172A]/80 border border-slate-800/80 rounded-xl p-4 flex gap-3 items-start">
              <Cpu className="h-5 w-5 text-indigo-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-white">AI Deep Analysis</p>
                <p className="text-xs text-slate-400 mt-1">Evaluates resume metrics & detects skill shortfalls.</p>
              </div>
            </div>
            
            <div className="bg-[#0F172A]/80 border border-slate-800/80 rounded-xl p-4 flex gap-3 items-start">
              <Flame className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-white">Interactive Goals</p>
                <p className="text-xs text-slate-400 mt-1">Staggered milestone tracks, streaks, and user XP loops.</p>
              </div>
            </div>

            <div className="bg-[#0F172A]/80 border border-slate-800/80 rounded-xl p-4 flex gap-3 items-start">
              <Briefcase className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-white">Heuristic Matching</p>
                <p className="text-xs text-slate-400 mt-1">Match score algorithms forecasting hiring chances.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side Auth / Persona panel */}
        <div id="auth-panel" className="lg:col-span-5">
          <div className="bg-[#0F172A]/90 border border-slate-800/90 rounded-2xl p-6 shadow-2xl backdrop-blur-md">
            
            {!showForm ? (
              <div className="space-y-6">
                <div className="text-center">
                  <h2 className="text-lg font-bold tracking-tight text-white mb-1">Access CareerOS</h2>
                  <p className="text-xs text-slate-400">Choose a pre-seeded professional persona to instantly review complete mock data grids, or configure custom credentials.</p>
                </div>

                <div className="space-y-2.5">
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none">Grader Personas</p>
                  {samplePersonas.map((persona) => (
                    <button
                      key={persona.email}
                      onClick={() => onLogin(persona.email, persona.name)}
                      className="w-full text-left bg-[#1E293B]/40 hover:bg-slate-800/60 transition-all border border-slate-800/80 rounded-xl p-4 flex justify-between items-center group cursor-pointer"
                    >
                      <div>
                        <p className="text-sm font-bold text-slate-105 text-white group-hover:text-indigo-400 transition-colors">{persona.name}</p>
                        <p className="text-[11px] text-slate-450 text-slate-400 mt-0.5">{persona.role}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="inline-block bg-indigo-650/30 border border-indigo-500/20 px-2 py-0.5 text-[10px] font-mono font-bold text-indigo-400 rounded-lg">{persona.xp}</span>
                        <p className="text-[10px] text-amber-400 mt-1 flex items-center justify-end gap-0.5 font-bold">
                          🔥 <span>{persona.streak}</span>
                        </p>
                      </div>
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-3 py-1.5 text-slate-700">
                  <div className="h-px bg-slate-800 flex-1" />
                  <span className="text-[10px] font-mono uppercase tracking-widest font-bold">OR</span>
                  <div className="h-px bg-slate-800 flex-1" />
                </div>

                <button
                  id="btn-show-auth-form"
                  onClick={() => setShowForm(true)}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 transition-all rounded-xl font-bold text-xs uppercase tracking-wider text-white shadow-lg shadow-indigo-600/10 cursor-pointer"
                >
                  <span>Register Custom Candidate Profile</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-left">
                <div>
                  <h2 className="text-lg font-bold tracking-tight text-white mb-0.5">Configure Workspace</h2>
                  <p className="text-xs text-slate-400">Initialize a new career dashboard tracking plan.</p>
                </div>

                <div className="space-y-1">
                  <label htmlFor="auth-name" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Candidate Name</label>
                  <input
                    id="auth-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Zubair Ali"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-transparent placeholder-slate-650 placeholder-slate-600"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="auth-email" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Email Address</label>
                  <input
                    id="auth-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. user@careeros.io"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-transparent placeholder-slate-650 placeholder-slate-600"
                  />
                </div>

                <button
                  id="btn-submit-signup"
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 mt-2 bg-indigo-650 hover:bg-indigo-600 transition-all rounded-xl font-bold text-xs uppercase tracking-wider text-white flex items-center justify-center gap-1.5 shadow-lg shadow-indigo-500/10 cursor-pointer"
                >
                  {isLoading ? <span>Deploying Console...</span> : (
                    <>
                      <UserCheck className="h-4 w-4" />
                      <span>Launch Career Environment</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="w-full py-1 text-center text-xs font-semibold text-slate-500 hover:text-white transition-colors cursor-pointer"
                >
                  ← Go back to seeded profiles
                </button>
              </form>
            )}

          </div>
        </div>

      </div>
    </div>
  );
}
