import { Flame, Trophy, Target, AlertCircle, ShieldCheck } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";

interface ProgressSidebarProps {
  progressPercentage: number;
  streak: number;
  totalDays: number;
  completedDaysCount: number;
  onMissedDayClick: () => void;
  goal: string;
}

function getProgressText(pct: number, completed: number, total: number): string {
  if (pct === 0) return "Ready to start — let's go!";
  if (pct === 100) return "You've crushed it! 🏆";
  return `You are ${pct}% on track — keep going!`;
}

export function ProgressSidebar({
  progressPercentage,
  streak,
  totalDays,
  completedDaysCount,
  onMissedDayClick,
  goal
}: ProgressSidebarProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="space-y-6"
    >
      {/* Agent label */}
      <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest">
        <span className="text-base">📊</span> Tracker Agent
      </div>

      <div className="glass-card rounded-3xl p-6 sm:p-8">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-display font-bold text-xl flex items-center">
            <Target className="w-5 h-5 mr-2 text-primary" />
            Your Journey
          </h3>
          <div className="px-3 py-1 bg-accent/10 text-accent rounded-full text-sm font-bold flex items-center">
            <Flame className="w-4 h-4 mr-1 fill-current" />
            {streak} Day Streak
          </div>
        </div>

        {/* Progress bar */}
        <div className="space-y-2 mb-4">
          <div className="flex justify-between text-sm font-medium">
            <span className="text-muted-foreground">Overall Progress</span>
            <span className="text-primary font-bold">{progressPercentage}%</span>
          </div>
          <Progress value={progressPercentage} className="h-4" />
          <p className="text-xs text-muted-foreground text-right mt-1">
            {completedDaysCount} of {totalDays} days completed
          </p>
        </div>

        {/* Dynamic progress text */}
        <AnimatePresence mode="wait">
          <motion.p
            key={progressPercentage}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="text-sm font-semibold text-primary mb-4"
            data-testid="text-progress-status"
          >
            {getProgressText(progressPercentage, completedDaysCount, totalDays)}
          </motion.p>
        </AnimatePresence>

        {/* "You're still on track" badge */}
        <AnimatePresence>
          {completedDaysCount > 0 && progressPercentage < 100 && (
            <motion.div
              key="on-track"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              data-testid="status-on-track"
              className="flex items-center gap-2 px-4 py-2.5 bg-blue-50 border border-blue-100 text-blue-700 rounded-xl text-sm font-semibold mb-4"
            >
              <ShieldCheck className="w-4 h-4 text-blue-500 shrink-0" />
              You're still on track 💪
            </motion.div>
          )}
        </AnimatePresence>

        <div className="bg-secondary/40 rounded-2xl p-4 mb-6 border border-primary/5">
          <p className="text-sm text-foreground/80 font-medium line-clamp-2">
            <span className="text-primary font-bold">Goal:</span> {goal}
          </p>
        </div>

        {progressPercentage === 100 ? (
          <div className="bg-green-50 text-green-700 p-4 rounded-2xl flex flex-col items-center justify-center text-center border border-green-200">
            <Trophy className="w-10 h-10 mb-2 text-green-500" />
            <p className="font-bold">Plan Completed!</p>
            <p className="text-xs mt-1">You've successfully reached your study goal.</p>
          </div>
        ) : (
          <div className="space-y-4 pt-4 border-t border-border/60">
            {/* Recovery Agent label */}
            <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest">
              <span className="text-base">🔄</span> Recovery Agent
            </div>
            <div className="flex items-start gap-3">
              <div className="p-2 bg-muted rounded-lg shrink-0 mt-0.5">
                <AlertCircle className="w-4 h-4 text-muted-foreground" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">I couldn't complete today</p>
                <p className="text-xs text-muted-foreground mt-0.5 mb-2">Life happens. Coach Nova will adjust your remaining schedule automatically.</p>
                <Button
                  data-testid="button-missed-day"
                  variant="outline"
                  size="sm"
                  className="w-full text-xs font-semibold"
                  onClick={onMissedDayClick}
                >
                  Adjust My Schedule
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
