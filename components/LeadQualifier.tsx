"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sun, ChevronRight, CheckCircle, Zap, TrendingUp, Clock, AlertCircle } from "lucide-react";

interface Step {
  id: string;
  question: string;
  type: "text" | "email" | "select";
  options?: string[];
  placeholder?: string;
}

const steps: Step[] = [
  { id: "name", question: "What's your name?", type: "text", placeholder: "John Smith" },
  { id: "email", question: "What's your email address?", type: "email", placeholder: "john@example.com" },
  { id: "propertyType", question: "What type of property is this for?", type: "select",
    options: ["Residential Home", "Commercial Building", "Industrial Facility", "Multi-family Unit"] },
  { id: "monthlyBill", question: "What's your average monthly electricity bill?", type: "select",
    options: ["Under $100", "$100–$200", "$200–$400", "$400–$600", "Over $600"] },
  { id: "roofAge", question: "How old is your roof?", type: "select",
    options: ["Under 5 years", "5–10 years", "10–15 years", "15–20 years", "Over 20 years"] },
  { id: "homeowner", question: "Are you the property owner?", type: "select",
    options: ["Yes, I own it", "No, I rent", "I'm a property manager"] },
  { id: "timeline", question: "When are you looking to go solar?", type: "select",
    options: ["ASAP (within 1 month)", "1–3 months", "3–6 months", "6–12 months", "Just exploring"] },
];

interface Result {
  score: number;
  tier: "Hot" | "Warm" | "Cold";
  summary: string;
  nextAction: string;
}

const tierConfig = {
  Hot: { color: "text-orange-400", bg: "bg-orange-500/10 border-orange-500/30", icon: Zap, label: "Hot Lead 🔥" },
  Warm: { color: "text-yellow-400", bg: "bg-yellow-500/10 border-yellow-500/30", icon: TrendingUp, label: "Warm Lead ⚡" },
  Cold: { color: "text-blue-400", bg: "bg-blue-500/10 border-blue-500/30", icon: Clock, label: "Nurture Lead 🌱" },
};

export default function LeadQualifier() {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [textInput, setTextInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  const step = steps[currentStep];
  const progress = ((currentStep) / steps.length) * 100;

  async function handleAnswer(value: string) {
    const updated = { ...answers, [step.id]: value };
    setAnswers(updated);
    setTextInput("");

    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      setLoading(true);
      try {
        const res = await fetch("/api/qualify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updated),
        });
        setResult(await res.json());
      } catch {
        setResult({ score: 0, tier: "Cold", summary: "Unable to score at this time.", nextAction: "Please try again." });
      }
      setLoading(false);
    }
  }

  function restart() {
    setCurrentStep(0);
    setAnswers({});
    setTextInput("");
    setResult(null);
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12"
      style={{ background: "radial-gradient(ellipse at top, rgba(234,179,8,0.08) 0%, transparent 60%), #09090b" }}>

      {/* Logo */}
      <div className="flex items-center gap-2 mb-10">
        <div className="w-10 h-10 rounded-xl bg-yellow-500/20 border border-yellow-400/30 flex items-center justify-center">
          <Sun size={20} className="text-yellow-400" />
        </div>
        <div>
          <p className="font-bold text-white leading-none">SolarPro Installers</p>
          <p className="text-xs text-white/40">Free Solar Assessment</p>
        </div>
      </div>

      <div className="w-full max-w-lg">
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="text-center py-16">
              <div className="w-16 h-16 rounded-full border-2 border-yellow-400/30 border-t-yellow-400 animate-spin mx-auto mb-4" />
              <p className="text-white/60">Analyzing your solar potential...</p>
            </motion.div>
          ) : result ? (
            <motion.div key="result" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              className="space-y-4">
              <div className={`p-6 rounded-2xl border ${tierConfig[result.tier].bg}`}>
                <div className="flex items-center justify-between mb-4">
                  <span className={`text-lg font-bold ${tierConfig[result.tier].color}`}>
                    {tierConfig[result.tier].label}
                  </span>
                  <div className="text-right">
                    <p className="text-3xl font-bold text-white">{result.score}</p>
                    <p className="text-xs text-white/40">/ 100</p>
                  </div>
                </div>
                {/* Score bar */}
                <div className="h-2 bg-white/5 rounded-full overflow-hidden mb-4">
                  <motion.div className={`h-full rounded-full ${
                    result.tier === "Hot" ? "bg-orange-400" : result.tier === "Warm" ? "bg-yellow-400" : "bg-blue-400"
                  }`} initial={{ width: 0 }} animate={{ width: `${result.score}%` }} transition={{ duration: 1, delay: 0.2 }} />
                </div>
                <p className="text-white/70 text-sm mb-4">{result.summary}</p>
                <div className="flex items-start gap-2 p-3 rounded-xl bg-white/5">
                  <AlertCircle size={16} className="text-yellow-400 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-white/80"><span className="text-yellow-400 font-medium">Next step: </span>{result.nextAction}</p>
                </div>
              </div>

              <div className="p-5 rounded-2xl border border-white/5 bg-white/[0.02]">
                <p className="text-sm font-semibold text-white mb-3">Your answers</p>
                <div className="space-y-1.5">
                  {steps.map((s) => (
                    <div key={s.id} className="flex justify-between text-sm">
                      <span className="text-white/40">{s.question.replace("?", "")}</span>
                      <span className="text-white/80">{answers[s.id]}</span>
                    </div>
                  ))}
                </div>
              </div>

              <button onClick={restart}
                className="w-full py-3 rounded-xl border border-white/10 hover:border-white/20 text-white/60 hover:text-white text-sm transition-colors">
                Start over
              </button>
            </motion.div>
          ) : (
            <motion.div key={currentStep} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
              {/* Progress */}
              <div className="mb-8">
                <div className="flex justify-between text-xs text-white/30 mb-2">
                  <span>Question {currentStep + 1} of {steps.length}</span>
                  <span>{Math.round(progress)}%</span>
                </div>
                <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                  <motion.div className="h-full bg-yellow-400 rounded-full"
                    animate={{ width: `${progress}%` }} transition={{ duration: 0.3 }} />
                </div>
              </div>

              <h2 className="text-2xl font-bold text-white mb-6">{step.question}</h2>

              {step.type === "select" ? (
                <div className="space-y-2">
                  {step.options?.map((opt) => (
                    <button key={opt} onClick={() => handleAnswer(opt)}
                      className="w-full flex items-center justify-between px-4 py-3.5 rounded-xl border border-white/10
                        hover:border-yellow-400/40 hover:bg-yellow-500/5 text-white/80 hover:text-white text-sm transition-all group">
                      {opt}
                      <ChevronRight size={16} className="text-white/20 group-hover:text-yellow-400 transition-colors" />
                    </button>
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  <input
                    type={step.type}
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && textInput.trim() && handleAnswer(textInput.trim())}
                    placeholder={step.placeholder}
                    autoFocus
                    className="w-full px-4 py-3.5 rounded-xl bg-white/5 border border-white/10 focus:border-yellow-400/40
                      text-white placeholder-white/30 outline-none text-sm transition-colors"
                  />
                  <button onClick={() => textInput.trim() && handleAnswer(textInput.trim())}
                    disabled={!textInput.trim()}
                    className="w-full py-3 rounded-xl bg-yellow-500 hover:bg-yellow-400 disabled:opacity-40
                      disabled:cursor-not-allowed text-black font-semibold text-sm transition-colors flex items-center justify-center gap-2">
                    Continue <ChevronRight size={16} />
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <p className="mt-10 text-white/20 text-xs">Demo project by Anes Ham · AI Lead Qualifier</p>
    </div>
  );
}
