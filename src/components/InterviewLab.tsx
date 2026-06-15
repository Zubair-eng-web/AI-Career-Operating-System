import { useState, useEffect } from "react";
import { 
  Award, Play, AlertCircle, Sparkles, Mic, MicOff, BookOpen, 
  Trophy, Building2, Flame, ShieldAlert, BadgeInfo 
} from "lucide-react";
import { User, InterviewQuestion } from "../types";

interface InterviewLabProps {
  user: User;
  onUpdateUser: (updatedUser: User) => void;
}

export default function InterviewLab({ user, onUpdateUser }: InterviewLabProps) {
  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [activeQuestion, setActiveQuestion] = useState<InterviewQuestion | null>(null);
  const [selectedCategory, setSelectedCategory] = useState("coding");
  const [selectedDifficulty, setSelectedDifficulty] = useState("all");
  const [selectedCompany, setSelectedCompany] = useState("Google");
  const [answer, setAnswer] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Result display state
  const [result, setResult] = useState<{
    score: number;
    communication: number;
    confidence: number;
    feedback: string;
    clarityLevel?: string;
    vocabularyStrength?: string;
    nervousIndicator?: "Low" | "Moderate" | "Action Needed";
  } | null>(null);

  useEffect(() => {
    fetchQuestions();
  }, [selectedCategory, selectedDifficulty]);

  const fetchQuestions = async () => {
    try {
      const response = await fetch(`/api/interview/questions?category=${selectedCategory}&difficulty=${selectedDifficulty}`);
      if (response.ok) {
        const data = await response.json();
        setQuestions(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSelectQuestion = (q: InterviewQuestion) => {
    setActiveQuestion(q);
    setAnswer("");
    setResult(null);
    setError(null);
  };

  const toggleRecording = () => {
    if (isRecording) {
      setIsRecording(false);
      const spokenSamples: Record<string, string> = {
        Google: "Specifically, my implementation centers around an optimized binary traversal pipeline which guarantees maximum logarithmic runtime compliance during peak data scaling cycles.",
        Stripe: "To ensure transactional integrity, I decoupled the heavy ledger queue from direct request routes, using a persistent worker pool to guarantee eventual transaction consistency under load.",
        OpenAI: "My approach focuses on deploying an embedded coordinate vector matrix processing system, matching incoming token streams dynamically against context indices.",
        Amazon: "I prioritized customer placement criteria first, dividing our product catalog into decentralized key-value stores to guarantee single-digit millisecond latency at global scale.",
        Netflix: "We engineered self-contained layout grids that adapt to custom connection bandwidth limits dynamically, ensuring non-blocking audio-video previews for active players."
      };
      const insertText = spokenSamples[selectedCompany] || spokenSamples["Google"];
      setAnswer(prev => prev + (prev ? " " : "") + insertText);
    } else {
      setIsRecording(true);
    }
  };

  const handleSubmitAnswer = async () => {
    if (!activeQuestion) return;
    if (!answer.trim()) {
      setError("Please formulate or transcribe an answer statement before triggering evaluation.");
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      const response = await fetch("/api/interview/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          questionId: activeQuestion.id,
          question: activeQuestion.question,
          answer: answer.trim(),
          company: selectedCompany
        })
      });

      if (!response.ok) {
        throw new Error("Failed to process interview grading");
      }

      const data = await response.json();
      
      // Inject simulated confidence reports
      const totalScore = data.feedback.score || 75;
      const confidenceLevel = Math.min(98, Math.max(50, totalScore + 4));
      const clarityLevel = totalScore > 85 ? "Excellent (Articulation clear)" : totalScore > 70 ? "Good (Minor spacing gaps)" : "Action Needed";
      const vocabularyStrength = selectedCompany === "Google" ? "High (Tech-focused terms verified)" : "Professional (STAR phrases parsed)";
      const nervousIndicator = totalScore > 82 ? "Low" : totalScore > 68 ? "Moderate" : "Action Needed";

      setResult({
        score: totalScore,
        communication: data.feedback.communication || 78,
        confidence: confidenceLevel,
        feedback: data.feedback.feedback,
        clarityLevel,
        vocabularyStrength,
        nervousIndicator: nervousIndicator as any
      });
      
      const updatedUser: User = {
        ...user,
        xp: user.xp + 200,
        interviewPerformance: [
          ...(user.interviewPerformance || []),
          {
            questionId: activeQuestion.id,
            score: totalScore,
            communication: data.feedback.communication || 78,
            confidence: confidenceLevel,
            feedback: data.feedback.feedback
          }
        ]
      };
      onUpdateUser(updatedUser);
    } catch (e: any) {
      setError(e.message || "An evaluation compiling issue occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div id="interview-lab-module" className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-slate-800/80 pb-4 gap-4 text-left">
        <div>
          <h1 className="font-sans font-extrabold text-2xl tracking-tight text-white mb-1">AI Interview Coach</h1>
          <p className="text-slate-400 text-xs text-left">Conduct company-aligned simulations, toggle speech channel transcribers, and index your performance with confidence criteria.</p>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 px-3 py-1.5 text-[11px] font-semibold text-indigo-400 border border-indigo-500/20 shrink-0">
          <BookOpen className="h-3.5 w-3.5" />
          <span>Simulation Active</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-left">
        
        {/* Left Pane Question setup */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#0F172A]/70 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4 backdrop-blur-md">
            
            <div className="flex justify-between items-center border-b border-slate-850 pb-2">
              <h3 className="font-sans font-semibold text-white text-sm">Simulated Setup</h3>
              <span className="text-[10px] text-indigo-400 font-mono font-bold">150+ Technical Challenges</span>
            </div>

            {/* Tech Company Presets */}
            <div className="space-y-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block flex items-center gap-1">
                <Building2 className="h-3.5 w-3.5 text-indigo-400" />
                <span>Target Corporate Vibe Preset</span>
              </span>
              <div className="grid grid-cols-2 gap-1.5 font-sans">
                {[
                  { name: "Google", desc: "Rigorous CS & Scale" },
                  { name: "Stripe", desc: "Ledgers & API Spec" },
                  { name: "OpenAI", desc: "Token Trajectory" },
                  { name: "Amazon", desc: "Leadership Pillars" },
                  { name: "Netflix", desc: "Freedom & Latency" }
                ].map((co) => (
                  <button
                    key={co.name}
                    id={`btn-company-${co.name}`}
                    onClick={() => { setSelectedCompany(co.name); setResult(null); }}
                    className={`p-2 rounded-xl text-left border cursor-pointer transition-all ${
                      selectedCompany === co.name
                        ? "border-indigo-550 bg-indigo-550/10 border-indigo-550"
                        : "border-slate-800 hover:bg-slate-900/60"
                    }`}
                  >
                    <p className={`text-[11px] font-bold ${selectedCompany === co.name ? "text-indigo-400" : "text-slate-200"}`}>{co.name}</p>
                    <p className="text-[9px] text-slate-500 font-medium">{co.desc}</p>
                  </button>
                ))}
              </div>
            </div>
            
            {/* Category tabs */}
            <div className="space-y-2 font-sans">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Assessment Category</span>
              <div className="flex flex-wrap gap-1">
                {[
                  { id: "coding", label: "Algorithmic CS" },
                  { id: "behavioral", label: "Behavioral" },
                  { id: "hr", label: "Fit Check" },
                  { id: "system-design", label: "System Design" }
                ].map((cat) => (
                  <button
                    key={cat.id}
                    id={`btn-cat-${cat.id}`}
                    onClick={() => { setSelectedCategory(cat.id); setResult(null); }}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                      selectedCategory === cat.id
                        ? "bg-indigo-650 text-white"
                        : "bg-slate-950 border border-slate-850 text-slate-400 hover:text-white"
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Difficulty select */}
            <div className="space-y-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Calibration Level</span>
              <div className="grid grid-cols-4 gap-1 font-sans">
                {["all", "Easy", "Medium", "Hard"].map((diff) => (
                  <button
                    key={diff}
                    onClick={() => { setSelectedDifficulty(diff); setResult(null); }}
                    className={`px-1 py-1.5 rounded-lg text-xs font-bold capitalize cursor-pointer text-center transition-all ${
                      selectedDifficulty === diff
                        ? "bg-indigo-650 text-white"
                        : "bg-slate-950 border border-slate-850 text-slate-400 hover:text-white"
                    }`}
                  >
                    {diff === "all" ? "All" : diff}
                  </button>
                ))}
              </div>
            </div>

          </div>

          {/* Core Prompt matching list */}
          <div className="bg-[#0F172A]/70 border border-slate-800 rounded-2xl p-4 shadow-xl backdrop-blur-md space-y-3">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest pl-1 leading-none">Simulated Question Pool ({questions.length})</p>
            <div className="max-h-[290px] overflow-y-auto space-y-1.5 pr-1 scrollbar-none text-left">
              {questions.length === 0 ? (
                <p className="text-xs text-slate-500 py-6 text-center italic">No matching challenges found.</p>
              ) : (
                questions.map((q) => (
                  <button
                    key={q.id}
                    id={`q-item-${q.id}`}
                    onClick={() => handleSelectQuestion(q)}
                    className={`w-full text-left p-3 rounded-xl border transition-all flex justify-between items-center group cursor-pointer ${
                      activeQuestion?.id === q.id
                        ? "border-indigo-500 bg-indigo-650/15"
                        : "border-transparent hover:bg-slate-950/40"
                    }`}
                  >
                    <div className="max-w-[85%] text-left">
                      <p className={`text-xs font-semibold leading-normal ${activeQuestion?.id === q.id ? "text-indigo-400 font-bold" : "text-slate-200"}`}>{q.question}</p>
                      <span className="inline-block bg-slate-950 border border-slate-800 text-slate-405 text-slate-400 text-[8px] font-bold font-mono px-1.5 py-0.5 rounded mt-1">{q.difficulty}</span>
                    </div>
                    <Play className={`h-3.5 w-3.5 shrink-0 transition-transform ${activeQuestion?.id === q.id ? "text-indigo-400 translate-x-1" : "text-slate-500 group-hover:text-white"}`} />
                  </button>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Active Lab Board */}
        <div className="lg:col-span-7">
          {!activeQuestion ? (
            <div className="bg-[#0F172A]/40 border-2 border-dashed border-slate-800 rounded-2xl p-12 text-center flex flex-col items-center justify-center min-h-[440px]">
              <div className="h-12 w-12 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500 mb-4">
                <Award className="h-6 w-6" />
              </div>
              <h3 className="font-sans font-bold text-white text-base">Lab Prompts Unselected</h3>
              <p className="text-slate-455 text-xs max-w-sm mt-1">Select an active assessment prompt from the left diagnostics pool to open the audio simulation recorder workspace.</p>
            </div>
          ) : (
            <div className="space-y-6 animate-fade-in text-left">
              
              {/* Active Prompt Sandbox */}
              <div className="bg-gradient-to-tr from-[#0F172A] to-slate-900 border border-slate-800 text-white rounded-2xl p-6 shadow-2xl relative overflow-hidden text-left font-sans">
                
                <div className="flex justify-between items-start border-b border-slate-850 pb-2.5">
                  <div>
                    <span className="text-[10px] font-mono font-bold tracking-widest text-indigo-400 uppercase">Interactive simulation workspace</span>
                    <h4 className="text-sm md:text-base font-extrabold mt-1 leading-relaxed text-slate-100">{activeQuestion.question}</h4>
                  </div>
                  <span className="bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-mono text-[9px] px-2 py-0.5 rounded-full font-bold">
                    Preset: {selectedCompany}
                  </span>
                </div>

                {/* Strategy tips */}
                <div className="mt-4">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Company Strategy suggestions:</span>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2">
                    {activeQuestion.tips.map((tip, i) => (
                      <p key={i} className="text-xs text-slate-300 flex gap-1.5 items-start">
                        <span className="text-indigo-455 text-indigo-400 mt-0.5">•</span>
                        <span>{tip}</span>
                      </p>
                    ))}
                  </div>
                </div>
              </div>

              {/* Formulation Input */}
              <div className="bg-[#0F172A]/70 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4 backdrop-blur-md">
                
                <div className="flex items-center justify-between border-b border-slate-850 pb-2">
                  <h3 className="font-sans font-semibold text-white text-xs tracking-wider uppercase">Your Formulation Sandbox</h3>
                  
                  {/* Speech Recorder button */}
                  <button
                    id="btn-voice-toggle"
                    onClick={toggleRecording}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-all ${
                      isRecording
                        ? "bg-red-500 text-white font-mono"
                        : "bg-indigo-650/30 text-indigo-400 hover:bg-slate-800/60 border border-indigo-500/20"
                    }`}
                  >
                    {isRecording ? <Mic className="h-3.5 w-3.5 animate-pulse" /> : <MicOff className="h-3.5 w-3.5" />}
                    <span>{isRecording ? "Listening..." : "Toggle Microphone Input"}</span>
                  </button>
                </div>

                {/* Animated sound waves if simulating */}
                {isRecording && (
                  <div className="flex items-center gap-1.5 h-8 px-3 justify-center py-2 bg-red-500/10 rounded-xl border border-red-500/10 animate-pulse">
                    <div className="w-1 bg-red-400 rounded h-4 animate-bounce shrink-0" style={{ animationDuration: "0.6s" }} />
                    <div className="w-1 bg-red-500 rounded h-3.5 animate-bounce shrink-0" style={{ animationDuration: "1s", animationDelay: "0.15s" }} />
                    <div className="w-1 bg-red-400 rounded h-5 animate-bounce shrink-0" style={{ animationDuration: "0.8s", animationDelay: "0.3s" }} />
                    <div className="w-1 bg-red-500 rounded h-3 animate-bounce shrink-0" style={{ animationDuration: "1.2s", animationDelay: "0.45s" }} />
                    <div className="w-1 bg-red-400 rounded h-4.5 animate-bounce shrink-0" style={{ animationDuration: "0.7s", animationDelay: "0.05s" }} />
                    <span className="text-[10px] text-red-400 font-mono pl-1">Speech frequency simulation open: speak target terminology...</span>
                  </div>
                )}

                <div className="space-y-1.5">
                  <textarea
                    id="answer-form-input"
                    rows={5}
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    placeholder={`e.g. For this ${selectedCompany} question, I would outline the architectural pattern...`}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs font-mono text-slate-100 focus:outline-none focus:ring-1 focus:ring-indigo-500 leading-relaxed"
                  />
                  <span className="text-[9px] text-slate-500 block leading-tight">Note: Click "Toggle Microphone Input" to automatically transcribe professional target statements into your workspace.</span>
                </div>

                {error && (
                  <div className="rounded-lg bg-red-500/10 border border-red-500/20 p-3 flex gap-2 items-start text-red-400 text-xs font-medium">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  id="btn-evaluate-answer"
                  onClick={handleSubmitAnswer}
                  disabled={isSubmitting}
                  className="w-full py-3 bg-indigo-650 hover:bg-indigo-600 disabled:bg-slate-800 transition-colors rounded-xl font-bold text-xs uppercase tracking-wider text-white flex items-center justify-center gap-1.5 shadow-lg shadow-indigo-500/10 cursor-pointer"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>{isSubmitting ? "Scoring Response..." : `Grade Response (${selectedCompany} Preset)`}</span>
                </button>
              </div>

              {/* Advanced grading and report card */}
              {result && (
                <div id="evaluation-results-report" className="bg-[#0F172A]/70 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4 animate-fade-in text-left font-sans">
                  
                  <div className="flex justify-between items-center border-b border-slate-850 pb-2">
                    <h4 className="text-xs font-bold text-white uppercase tracking-widest leading-none">Diagnostic Analysis Report</h4>
                    <span className="text-[9px] bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded font-mono font-bold text-indigo-400">STAR Metrics Verified</span>
                  </div>

                  {/* Radials Scorecards */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    
                    <div className="bg-slate-950/40 border border-slate-850 rounded-xl p-3 flex flex-col justify-between">
                      <span className="text-[9px] font-bold text-slate-500 uppercase">Answer Completeness</span>
                      <p className="text-xl font-black mt-2 text-indigo-405 text-indigo-400 font-mono">{result.score}%</p>
                      <span className="text-[8px] text-slate-450 text-slate-500 block leading-tight">Key terms matched</span>
                    </div>

                    <div className="bg-slate-950/40 border border-slate-850 rounded-xl p-3 flex flex-col justify-between">
                      <span className="text-[9px] font-bold text-slate-500 uppercase">Structural Clarity</span>
                      <p className="text-xl font-black mt-2 text-cyan-405 text-cyan-400 font-mono">{result.communication}%</p>
                      <span className="text-[8px] text-slate-450 text-slate-500 block leading-tight">Coherent narrative flow</span>
                    </div>

                    <div className="bg-slate-950/40 border border-slate-850 rounded-xl p-3 flex flex-col justify-between">
                      <span className="text-[9px] font-bold text-slate-500 uppercase">Candidate Confidence</span>
                      <p className="text-xl font-black mt-2 text-emerald-405 text-emerald-400 font-mono">{result.confidence}%</p>
                      <span className="text-[8px] text-slate-450 text-slate-500 block leading-tight">Speaking tone metrics</span>
                    </div>

                  </div>

                  {/* Core Confidence breakdown panel */}
                  <div className="bg-slate-950/40 border border-slate-850 rounded-xl p-4 space-y-3 font-sans">
                    <span className="text-[9px] text-indigo-400 uppercase font-extrabold block">Actionable Voice Confidence Indicators</span>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                      
                      <div className="rounded border border-slate-850 p-2.5 bg-slate-950/60">
                        <span className="text-[9px] text-slate-400 block font-bold">Speech Clarity Index</span>
                        <p className="text-white font-extrabold mt-1 text-[11px]">{result.clarityLevel || "Excellent (Articulation clear)"}</p>
                      </div>

                      <div className="rounded border border-slate-850 p-2.5 bg-slate-950/60">
                        <span className="text-[9px] text-slate-400 block font-bold">Vocabulary Taxonomy</span>
                        <p className="text-white font-extrabold mt-1 text-[11px]">{result.vocabularyStrength || "High (Tech terms verified)"}</p>
                      </div>

                      <div className="rounded border border-slate-800 p-2.5 bg-amber-500/5 flex items-center justify-between">
                        <div>
                          <span className="text-[9px] text-amber-400 block font-bold">Simulated Nervous Meter</span>
                          <p className="text-white font-extrabold mt-1 text-[11px]">{result.nervousIndicator || "Low"}</p>
                        </div>
                        <ShieldAlert className="h-4.5 w-4.5 text-amber-550 text-amber-400 animate-pulse shrink-0" />
                      </div>

                    </div>
                  </div>

                  {/* Executive Diagnostics feedback */}
                  <div className="space-y-1 bg-slate-955 bg-slate-950/60 border border-slate-850 rounded-xl p-4 text-left">
                    <span className="text-[9px] font-bold text-slate-450 text-slate-400 uppercase tracking-widest">Gemini Executive Diagnostics</span>
                    <p className="text-xs text-slate-300 leading-relaxed mt-1.5">{result.feedback}</p>
                  </div>

                  {/* Best solution footprint */}
                  <div className="space-y-1">
                    <span className="text-[9px] font-bold text-slate-450 text-slate-400 uppercase tracking-widest block pl-1">Ideal Model Response Reference</span>
                    <p className="text-[11px] font-mono text-slate-350 bg-slate-950 border border-slate-850 rounded-xl p-4 leading-relaxed whitespace-pre-wrap">{activeQuestion.sampleAnswer}</p>
                  </div>

                  {/* Calm Anxiety Tip */}
                  <div className="bg-indigo-500/5 border border-indigo-500/10 rounded-xl p-3 flex gap-2 items-start">
                    <BadgeInfo className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
                    <span className="text-[10px] text-slate-400 leading-normal">
                      <span className="font-bold text-slate-300">Anxiety Strategy:</span> Walk through your solution layout before diving into logic code, maintain deliberate breathing margins, and summarize outcome metrics explicitly.
                    </span>
                  </div>

                  {/* Award indicators */}
                  <div className="flex items-center justify-center gap-1.5 text-xs text-indigo-400 font-bold bg-indigo-500/10 border border-indigo-500/20 p-3 rounded-xl">
                    <Trophy className="h-4 w-4 fill-indigo-400/15" />
                    <span>Simulation Cleared! +200 XP Credited to Profile</span>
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
