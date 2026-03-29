import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, CheckCircle2, Lightbulb, LogOut } from "lucide-react";
import { useStudySession } from "@/hooks/use-study-session";
import { GoalInput } from "@/components/study/goal-input";
import { DayCard } from "@/components/study/day-card";
import { ProgressSidebar } from "@/components/study/progress-sidebar";
import { MotivationPanel } from "@/components/study/motivation-panel";
import { MissedDayDialog } from "@/components/study/missed-day-dialog";
import { useAuth } from "@workspace/auth-web";

const SMART_TIPS = [
  { emoji: "⏱️", tip: "Start with just 30 mins today — momentum beats perfection." },
  { emoji: "🔁", tip: "Focus on consistency over intensity. Daily reps build mastery." },
  { emoji: "📵", tip: "Put your phone on Do Not Disturb during each study session." },
];

export default function Home() {
  const { user, logout } = useAuth();
  const {
    currentGoal,
    studyPlan,
    completedDays,
    streak,
    progressPercentage,
    totalDays,
    isGenerating,
    isAdjusting,
    motivation,
    isFetchingMotivation,
    actions
  } = useStudySession();

  const [isMissedDayModalOpen, setIsMissedDayModalOpen] = useState(false);
  const [showSuccessBanner, setShowSuccessBanner] = useState(false);

  // Show success banner briefly when plan is generated
  useEffect(() => {
    if (studyPlan) {
      setShowSuccessBanner(true);
      const timer = setTimeout(() => setShowSuccessBanner(false), 3500);
      return () => clearTimeout(timer);
    }
  }, [studyPlan?.goal]);

  // Close modal when adjusting finishes
  useEffect(() => {
    if (!isAdjusting && isMissedDayModalOpen) {
      setIsMissedDayModalOpen(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdjusting]);

  return (
    <div className="min-h-screen relative pb-20">
      {/* Top Nav Bar */}
      <nav className="relative z-20 flex items-center justify-between px-4 sm:px-6 lg:px-8 pt-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center shadow">
            <BookOpen className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-slate-900 text-sm hidden sm:block">
            StudySync <span className="text-blue-600">AI</span>
          </span>
        </div>
        {user && (
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-white/80 backdrop-blur-sm border border-slate-200 rounded-2xl px-3 py-1.5 shadow-sm">
              {user.profileImageUrl ? (
                <img
                  src={user.profileImageUrl}
                  alt={user.firstName ?? "User"}
                  className="w-6 h-6 rounded-full object-cover"
                />
              ) : (
                <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs font-bold">
                  {(user.firstName ?? user.email ?? "U")[0].toUpperCase()}
                </div>
              )}
              <span className="text-xs font-medium text-slate-700 max-w-[120px] truncate hidden sm:block">
                {user.firstName ?? user.email ?? "Learner"}
              </span>
            </div>
            <button
              onClick={() => logout()}
              className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-red-500 transition-colors bg-white/80 backdrop-blur-sm border border-slate-200 rounded-2xl px-3 py-1.5 shadow-sm font-medium"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:block">Sign out</span>
            </button>
          </div>
        )}
      </nav>

      {/* Background gradient hero */}
      <div className="absolute top-0 left-0 right-0 h-[45vh] md:h-[55vh] z-0 overflow-hidden pointer-events-none">
        <div className="w-full h-full bg-gradient-to-br from-blue-100 via-indigo-50 to-purple-100 opacity-70" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/80 to-background" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-24">

        {/* Header Section */}
        <header className="text-center mb-8 sm:mb-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center justify-center p-2.5 bg-white shadow-xl shadow-primary/10 rounded-2xl mb-4 border border-primary/10"
          >
            <BookOpen className="w-6 h-6 text-primary" />
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-3xl sm:text-4xl md:text-5xl font-black mb-3 tracking-tight"
          >
            StudySync <span className="text-gradient">AI</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-base sm:text-lg text-muted-foreground max-w-xl mx-auto font-medium"
          >
            Your intelligent learning consistency coach. Tell us what you want to master, and we'll map out the path.
          </motion.p>
        </header>

        {/* Dynamic Content Area */}
        <AnimatePresence mode="wait">
          {!studyPlan ? (
            <motion.div
              key="input-section"
              exit={{ opacity: 0, y: -20 }}
              className="mt-8 sm:mt-16"
            >
              {/* Planner Agent label */}
              <div className="flex items-center justify-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest mb-6">
                <span className="text-base">🧠</span> Planner Agent
              </div>
              <GoalInput
                onGenerate={actions.generatePlan}
                isLoading={isGenerating}
              />
            </motion.div>
          ) : (
            <motion.div
              key="plan-section"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
            >
              {/* Left Column: The Plan */}
              <div className="lg:col-span-8 space-y-6">
                {/* Planner Agent label */}
                <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest">
                  <span className="text-base">🧠</span> Planner Agent
                </div>

                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold font-display">Your 5-Day Plan</h2>
                </div>

                {/* Plan generated success banner */}
                <AnimatePresence>
                  {showSuccessBanner && (
                    <motion.div
                      key="success-banner"
                      initial={{ opacity: 0, y: -10, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.97 }}
                      transition={{ duration: 0.3 }}
                      data-testid="status-plan-generated"
                      className="flex items-center gap-2.5 px-4 py-3 bg-green-50 border border-green-200 text-green-700 rounded-2xl text-sm font-semibold shadow-sm"
                    >
                      <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />
                      Plan generated successfully ✅ — Hey! I've created a plan for you 👇
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className={isAdjusting ? "opacity-50 pointer-events-none transition-opacity" : ""}>
                  <div className="grid gap-4 sm:gap-6">
                    {studyPlan.days.map((day, index) => (
                      <DayCard
                        key={day.day}
                        index={index}
                        day={day}
                        isCompleted={completedDays.has(day.day)}
                        onToggle={() => actions.toggleDayCompletion(day.day)}
                      />
                    ))}
                  </div>
                </div>

                {/* Smart Tips */}
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.6 }}
                  className="rounded-2xl border border-primary/10 bg-primary/3 p-5 space-y-3"
                  data-testid="section-smart-tips"
                >
                  <div className="flex items-center gap-2 text-xs font-bold text-primary uppercase tracking-widest mb-1">
                    <Lightbulb className="w-3.5 h-3.5" /> Smart Tips from Coach Nova
                  </div>
                  {SMART_TIPS.map(({ emoji, tip }, i) => (
                    <div key={i} className="flex items-start gap-2.5 text-sm text-foreground/80">
                      <span className="shrink-0 text-base leading-snug">{emoji}</span>
                      <span>{tip}</span>
                    </div>
                  ))}
                </motion.div>
              </div>

              {/* Right Column: Sidebar */}
              <div className="lg:col-span-4 space-y-6 sticky top-8">
                <ProgressSidebar
                  progressPercentage={progressPercentage}
                  streak={streak}
                  totalDays={totalDays}
                  completedDaysCount={completedDays.size}
                  onMissedDayClick={() => setIsMissedDayModalOpen(true)}
                  goal={currentGoal}
                />

                {/* Coach Nova label */}
                <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest">
                  <span className="text-base">🤖</span> Coach Nova
                </div>

                <MotivationPanel
                  motivation={motivation}
                  isLoading={isFetchingMotivation}
                  baseMessage={studyPlan.motivationalMessage}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {studyPlan && (
        <MissedDayDialog
          open={isMissedDayModalOpen}
          onOpenChange={setIsMissedDayModalOpen}
          days={studyPlan.days}
          completedDays={completedDays}
          onAdjust={actions.adjustForMissedDay}
          isAdjusting={isAdjusting}
        />
      )}
    </div>
  );
}
