import { useState, FormEvent } from "react";
import { Settings, CheckCircle, Plus, X } from "lucide-react";
import { User } from "../types";

interface ProfileSettingsProps {
  user: User;
  onUpdateUser: (updatedUser: User) => void;
}

export default function ProfileSettings({ user, onUpdateUser }: ProfileSettingsProps) {
  const [title, setTitle] = useState(user.title || "Full Stack AI Engineer");
  const [targetRole, setTargetRole] = useState(user.targetRole || "Full Stack AI Engineer");
  const [experienceLevel, setExperienceLevel] = useState<"Junior" | "Mid" | "Senior" | "Lead">(user.experienceLevel || "Junior");
  const [skills, setSkills] = useState<string[]>(user.skills || []);
  const [newSkill, setNewSkill] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleAddSkill = () => {
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill("");
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setSkills(skills.filter(s => s !== skillToRemove));
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setMessage(null);
    try {
      const response = await fetch("/api/user/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: user.id,
          title,
          targetRole,
          experienceLevel,
          skills
        })
      });

      if (response.ok) {
        const data = await response.json();
        onUpdateUser(data.user);
        setMessage("Profile configured successfully!");
        setTimeout(() => setMessage(null), 3000);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div id="profile-settings-module" className="mx-auto max-w-2xl space-y-6 text-left">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
        <div className="h-10 w-10 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-xl flex items-center justify-center shrink-0">
          <Settings className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-sans font-extrabold text-2xl tracking-tight text-white">Career Profile Alignment</h1>
          <p className="text-slate-400 text-xs mt-0.5">Customize your operational credentials to sync candidacy criteria scores immediately across platform channels.</p>
        </div>
      </div>

      <form onSubmit={handleSave} className="bg-[#0F172A]/70 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5 backdrop-blur-md">
        
        {/* Email read only */}
        <div className="space-y-1">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block font-mono">Profile Account</span>
          <p className="text-xs font-mono text-indigo-400 bg-slate-950/60 rounded-xl p-3 border border-slate-850">{user.email}</p>
        </div>

        {/* Operating Role */}
        <div className="space-y-1.5 font-sans">
          <label htmlFor="settings-operating-title" className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Current Operating Title</label>
          <input
            id="settings-operating-title"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-slate-950 border border-slate-855 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-505"
          />
        </div>

        {/* Target role */}
        <div className="space-y-1.5 font-sans">
          <label htmlFor="settings-target-role" className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Target Career Goal</label>
          <input
            id="settings-target-role"
            type="text"
            required
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            className="w-full bg-slate-950 border border-slate-855 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-505"
          />
        </div>

        {/* Experience tier */}
        <div className="space-y-1.5 text-left">
          <label htmlFor="select-settings-exp" className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Experience Level Tier</label>
          <select
            id="select-settings-exp"
            value={experienceLevel}
            onChange={(e) => setExperienceLevel(e.target.value as any)}
            className="w-full bg-slate-950 border border-slate-855 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:ring-1 focus:ring-indigo-505"
          >
            <option value="Junior">Junior Level Candidate</option>
            <option value="Mid">Mid-tier Specialist</option>
            <option value="Senior font-sans">Senior Expert</option>
            <option value="Lead">Lead Director / Principal</option>
          </select>
        </div>

        {/* Skills block */}
        <div className="space-y-1.5 text-left">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Skill Competency Blocks</label>
          
          <div className="flex gap-2">
            <input
              id="skill-adder-textbox"
              type="text"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              placeholder="e.g. Kubernetes, Python, LangChain..."
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleAddSkill(); } }}
              className="flex-1 bg-slate-950 border border-slate-855 rounded-xl px-4 py-2 text-xs text-white placeholder-slate-705 focus:outline-none focus:ring-1 focus:ring-indigo-505"
            />
            <button
              id="btn-add-tag-skill"
              type="button"
              onClick={handleAddSkill}
              className="bg-slate-900 hover:bg-slate-805 border border-slate-800 text-white rounded-xl px-3.5 py-2 text-xs font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add</span>
            </button>
          </div>

          <div id="skills-tag-pills-cloud" className="flex flex-wrap gap-1.5 mt-3 pt-2">
            {skills.map((sk) => (
              <span key={sk} className="bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-1 text-xs font-bold text-indigo-400 rounded-lg flex items-center gap-1.5">
                <span>{sk}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveSkill(sk)}
                  className="hover:text-red-400 text-indigo-305 text-indigo-450 focus:outline-none cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            ))}
          </div>
        </div>

        {message && (
          <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/20 p-3 flex gap-2 items-center text-emerald-450 text-xs font-medium animate-fade-in">
            <CheckCircle className="h-4 w-4 shrink-0" />
            <span>{message}</span>
          </div>
        )}

        <button
          id="btn-save-settings"
          type="submit"
          className="w-full py-3 bg-indigo-650 hover:bg-indigo-600 font-bold text-xs uppercase tracking-wider text-white rounded-xl shadow-lg shadow-indigo-500/10 cursor-pointer transition-colors"
        >
          Synchronize Profile
        </button>

      </form>
    </div>
  );
}
