import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Lightbulb } from "lucide-react";
import type { MotivationResponse } from "@workspace/api-client-react";

interface MotivationPanelProps {
  motivation?: MotivationResponse | null;
  isLoading: boolean;
  baseMessage?: string;
}

export function MotivationPanel({ motivation, isLoading, baseMessage }: MotivationPanelProps) {
  if (!motivation && !baseMessage && !isLoading) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="glass-card rounded-3xl p-6 sm:p-8 relative overflow-hidden"
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full -mr-8 -mt-8" />

      <div className="flex items-center gap-4 mb-5 relative z-10">
        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center border border-primary/10 shadow-inner text-2xl select-none">
          🤖
        </div>
        <div className="flex-1">
          <h3 className="font-bold text-foreground">Coach Nova</h3>
          <p className="text-xs text-primary font-medium tracking-wide uppercase">Your AI Study Coach</p>
        </div>
        {/* Live status dot */}
        <div className="flex items-center gap-1.5 text-xs text-green-600 font-semibold bg-green-50 border border-green-100 px-2.5 py-1 rounded-full" data-testid="status-coach-active">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
          </span>
          Active
        </div>
      </div>

      <div className="space-y-4 relative z-10">
        <AnimatePresence mode="wait">
          {isLoading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-2 py-2"
            >
              <div className="h-4 bg-muted animate-pulse rounded w-3/4" />
              <div className="h-4 bg-muted animate-pulse rounded w-full" />
              <div className="h-4 bg-muted animate-pulse rounded w-5/6" />
            </motion.div>
          ) : (
            <motion.div
              key="content"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="bg-primary/5 rounded-2xl p-4 border border-primary/10">
                <Sparkles className="w-4 h-4 text-primary mb-2" />
                <p className="text-sm font-medium leading-relaxed text-foreground/90 italic">
                  "{motivation ? motivation.message : baseMessage}"
                </p>
              </div>

              {motivation?.tip && (
                <div className="mt-4 flex gap-3">
                  <div className="mt-0.5 shrink-0">
                    <Lightbulb className="w-4 h-4 text-accent" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-accent uppercase tracking-wider mb-1">Pro Tip</p>
                    <p className="text-sm text-muted-foreground">{motivation.tip}</p>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Last updated */}
      <p className="mt-5 text-xs text-muted-foreground/60 text-right relative z-10" data-testid="status-last-updated">
        Last updated: just now
      </p>
    </motion.div>
  );
}
