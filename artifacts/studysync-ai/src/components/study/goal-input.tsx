import { useState, useEffect } from "react";
import { Sparkles, ArrowRight, Brain, Search, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";

interface GoalInputProps {
  onGenerate: (goal: string) => void;
  isLoading: boolean;
}

const THINKING_STEPS = [
  { icon: Search, text: "Analyzing your goal…" },
  { icon: Brain, text: "Understanding your learning pattern…" },
  { icon: Wand2, text: "Creating a personalized plan…" },
];

export function GoalInput({ onGenerate, isLoading }: GoalInputProps) {
  const [goal, setGoal] = useState("");
  const [thinkingStep, setThinkingStep] = useState(0);

  useEffect(() => {
    if (!isLoading) {
      setThinkingStep(0);
      return;
    }
    const interval = setInterval(() => {
      setThinkingStep(prev => (prev + 1) % THINKING_STEPS.length);
    }, 1800);
    return () => clearInterval(interval);
  }, [isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (goal.trim()) {
      onGenerate(goal.trim());
    }
  };

  const StepIcon = THINKING_STEPS[thinkingStep].icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full max-w-2xl mx-auto"
    >
      <div className="glass-panel rounded-2xl p-1.5 relative group focus-within:ring-4 focus-within:ring-primary/20 transition-all duration-300 shadow-xl shadow-black/5">
        <form onSubmit={handleSubmit} className="relative flex items-center">
          <div className="absolute left-3 sm:left-4 flex items-center justify-center text-primary/60">
            <Sparkles className="w-4 h-4 animate-pulse duration-3000" />
          </div>

          <input
            data-testid="input-learning-goal"
            type="text"
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            placeholder="I want to learn React and build modern web apps..."
            className="w-full bg-transparent border-none pl-10 sm:pl-11 pr-28 sm:pr-36 py-3 text-sm sm:text-base text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-0"
            disabled={isLoading}
          />

          <div className="absolute right-1.5 flex items-center">
            <Button
              data-testid="button-generate-plan"
              type="submit"
              disabled={!goal.trim() || isLoading}
              variant="premium"
              size="sm"
              className="h-9 rounded-xl font-semibold px-4 text-sm"
            >
              {isLoading ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-1.5" />
                  Generating...
                </>
              ) : (
                <>
                  Generate Plan
                  <ArrowRight className="ml-1.5 w-3.5 h-3.5" />
                </>
              )}
            </Button>
          </div>
        </form>
      </div>

      <AnimatePresence mode="wait">
        {isLoading ? (
          <motion.div
            key="thinking"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
            className="mt-6 flex flex-col items-center gap-4"
            data-testid="status-analyzing"
          >
            {/* Step indicator */}
            <div className="flex items-center gap-3 bg-white border border-primary/10 shadow-md rounded-2xl px-5 py-3">
              <AnimatePresence mode="wait">
                <motion.span
                  key={thinkingStep}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 8 }}
                  transition={{ duration: 0.3 }}
                  className="flex items-center gap-2.5 text-sm font-semibold text-primary"
                >
                  <StepIcon className="w-4 h-4 shrink-0" />
                  {THINKING_STEPS[thinkingStep].text}
                </motion.span>
              </AnimatePresence>
            </div>

            {/* Step dots */}
            <div className="flex items-center gap-2">
              {THINKING_STEPS.map((_, i) => (
                <motion.div
                  key={i}
                  animate={{ opacity: i === thinkingStep ? 1 : 0.3, scale: i === thinkingStep ? 1.2 : 1 }}
                  transition={{ duration: 0.3 }}
                  className="w-2 h-2 rounded-full bg-primary"
                />
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="suggestions"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="mt-6 flex flex-wrap justify-center gap-2 text-sm text-muted-foreground font-medium"
          >
            <span>Try:</span>
            <button onClick={() => setGoal("Python for Data Science")} className="hover:text-primary transition-colors cursor-pointer bg-white px-3 py-1 rounded-full shadow-sm border">Python for Data Science</button>
            <button onClick={() => setGoal("Spanish conversational basics")} className="hover:text-primary transition-colors cursor-pointer bg-white px-3 py-1 rounded-full shadow-sm border">Spanish conversational basics</button>
            <button onClick={() => setGoal("Digital Marketing 101")} className="hover:text-primary transition-colors cursor-pointer bg-white px-3 py-1 rounded-full shadow-sm border hidden sm:block">Digital Marketing 101</button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
