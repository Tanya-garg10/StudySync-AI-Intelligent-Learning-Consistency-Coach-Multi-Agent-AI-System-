import { Check, Clock, ListTodo } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import type { StudyDay } from "@workspace/api-client-react";

interface DayCardProps {
  day: StudyDay;
  isCompleted: boolean;
  onToggle: () => void;
  index: number;
}

export function DayCard({ day, isCompleted, onToggle, index }: DayCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      className={cn(
        "relative rounded-2xl transition-all duration-300 overflow-hidden group border",
        isCompleted
          ? "bg-secondary/30 border-primary/20 shadow-sm"
          : "glass-card hover:shadow-hover border-border"
      )}
    >
      {/* Decorative side bar */}
      <div
        className={cn(
          "absolute left-0 top-0 bottom-0 w-1.5 transition-colors duration-300",
          isCompleted ? "bg-primary" : "bg-transparent group-hover:bg-primary/20"
        )}
      />

      <div className="p-6 sm:p-7 ml-1">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 space-y-1">
            <div className="flex items-center gap-2 mb-2">
              <span className={cn(
                "text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-md",
                isCompleted ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
              )}>
                Day {day.day}
              </span>
              <span className="flex items-center text-xs text-muted-foreground font-medium bg-muted/50 px-2 py-1 rounded-md">
                <Clock className="w-3.5 h-3.5 mr-1" />
                {day.duration}
              </span>
            </div>
            <h3 className={cn(
              "text-xl font-bold transition-colors",
              isCompleted ? "text-primary/70 line-through" : "text-foreground"
            )}>
              {day.title}
            </h3>
          </div>

          <button
            data-testid={`checkbox-day-${day.day}`}
            onClick={onToggle}
            className={cn(
              "shrink-0 w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer shadow-sm border-2",
              isCompleted
                ? "bg-primary border-primary text-white scale-110 shadow-primary/30"
                : "bg-white border-muted hover:border-primary/50 text-transparent hover:bg-primary/5"
            )}
            aria-label={isCompleted ? "Mark as incomplete" : "Mark as complete"}
          >
            <Check className="w-5 h-5 stroke-[3]" />
          </button>
        </div>

        <div className="mt-5 space-y-3">
          <div className="flex items-center text-sm font-semibold text-foreground/80 mb-1">
            <ListTodo className="w-4 h-4 mr-2 text-primary" />
            Tasks
          </div>
          <ul className="space-y-2.5">
            {day.tasks.map((task, idx) => (
              <li
                key={idx}
                className={cn(
                  "flex items-start text-sm transition-opacity duration-300",
                  isCompleted ? "text-muted-foreground opacity-60" : "text-foreground/90"
                )}
              >
                <div className={cn(
                  "w-1.5 h-1.5 rounded-full mt-1.5 mr-3 shrink-0 transition-colors",
                  isCompleted ? "bg-primary/40" : "bg-primary/80"
                )} />
                <span className="leading-relaxed">{task}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </motion.div>
  );
}
