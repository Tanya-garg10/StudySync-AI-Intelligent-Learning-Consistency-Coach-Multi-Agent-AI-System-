import { useState, useCallback, useEffect } from "react";
import { 
  useGenerateStudyPlan, 
  useAdjustStudyPlan, 
  useGetMotivation 
} from "@workspace/api-client-react";
import type { StudyPlan } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import confetti from "canvas-confetti";

export function useStudySession() {
  const { toast } = useToast();
  
  // Local state for the session
  const [currentGoal, setCurrentGoal] = useState<string>("");
  const [studyPlan, setStudyPlan] = useState<StudyPlan | null>(null);
  const [completedDays, setCompletedDays] = useState<Set<number>>(new Set());
  const [streak, setStreak] = useState<number>(0);
  
  // API Hooks
  const generatePlanMutation = useGenerateStudyPlan({
    mutation: {
      onSuccess: (data) => {
        setStudyPlan(data);
        setCurrentGoal(data.goal);
        setCompletedDays(new Set());
        setStreak(0);
        toast({
          title: "Plan Generated!",
          description: "Your personalized study plan is ready.",
        });
      },
      onError: (error) => {
        toast({
          title: "Failed to generate plan",
          description: error instanceof Error ? error.message : "An unexpected error occurred",
          variant: "destructive",
        });
      }
    }
  });

  const adjustPlanMutation = useAdjustStudyPlan({
    mutation: {
      onSuccess: (data) => {
        // Keep completed days that are before the missed day
        // The API returns a full new plan, we just update it
        setStudyPlan(data);
        // We could selectively clear completed days, but for simplicity we'll keep
        // the ones marked completed in the new plan, or assume the user needs to re-verify
        
        toast({
          title: "Plan Adjusted",
          description: "Your plan has been updated to get you back on track.",
        });
      },
      onError: (error) => {
        toast({
          title: "Failed to adjust plan",
          description: "Could not reorganize your schedule. Try again.",
          variant: "destructive",
        });
      }
    }
  });

  const getMotivationMutation = useGetMotivation();

  // Derived state
  const totalDays = studyPlan?.days.length || 5;
  const progressPercentage = totalDays > 0 ? Math.round((completedDays.size / totalDays) * 100) : 0;

  // Actions
  const generatePlan = (goal: string) => {
    generatePlanMutation.mutate({ data: { goal } });
  };

  const toggleDayCompletion = (dayNumber: number) => {
    setCompletedDays(prev => {
      const next = new Set(prev);
      let newStreak = streak;
      
      if (next.has(dayNumber)) {
        next.delete(dayNumber);
        newStreak = Math.max(0, newStreak - 1);
      } else {
        next.add(dayNumber);
        newStreak += 1;
        
        // Trigger confetti if fully completed
        if (next.size === totalDays) {
          confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#2563eb', '#3b82f6', '#93c5fd', '#ffffff']
          });
          toast({
            title: "Goal Completed! 🎉",
            description: "Amazing job sticking to your study plan!",
          });
        }
      }
      
      setStreak(newStreak);
      return next;
    });
  };

  const adjustForMissedDay = (missedDay: number) => {
    if (!studyPlan || !currentGoal) return;
    
    // Remaining days are ones not yet completed and coming after the missed day conceptually
    const remainingDays = studyPlan.days.filter(d => !completedDays.has(d.day));
    
    adjustPlanMutation.mutate({
      data: {
        goal: currentGoal,
        missedDay,
        currentProgress: progressPercentage,
        remainingDays
      }
    });
  };

  // Fetch motivation when progress significantly changes
  useEffect(() => {
    if (studyPlan && currentGoal && completedDays.size > 0) {
      getMotivationMutation.mutate({
        data: {
          goal: currentGoal,
          progress: progressPercentage,
          streak: streak
        }
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [completedDays.size, currentGoal]);

  return {
    currentGoal,
    studyPlan,
    completedDays,
    streak,
    progressPercentage,
    totalDays,
    isGenerating: generatePlanMutation.isPending,
    isAdjusting: adjustPlanMutation.isPending,
    motivation: getMotivationMutation.data,
    isFetchingMotivation: getMotivationMutation.isPending,
    actions: {
      generatePlan,
      toggleDayCompletion,
      adjustForMissedDay
    }
  };
}
