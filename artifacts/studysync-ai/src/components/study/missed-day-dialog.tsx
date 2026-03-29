import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertCircle } from "lucide-react";
import type { StudyDay } from "@workspace/api-client-react/src/generated/api.schemas";

interface MissedDayDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  days: StudyDay[];
  completedDays: Set<number>;
  onAdjust: (dayId: number) => void;
  isAdjusting: boolean;
}

export function MissedDayDialog({ 
  open, 
  onOpenChange, 
  days, 
  completedDays, 
  onAdjust,
  isAdjusting
}: MissedDayDialogProps) {
  const [selectedDay, setSelectedDay] = useState<string>("");

  const handleAdjust = () => {
    if (selectedDay) {
      onAdjust(parseInt(selectedDay, 10));
      // We don't close immediately, let the parent control it or close on success
    }
  };

  // Only show days that are NOT completed as options to have missed
  const availableDays = days.filter(d => !completedDays.has(d.day));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] rounded-3xl p-6">
        <DialogHeader>
          <div className="mx-auto w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mb-4">
            <AlertCircle className="w-6 h-6 text-orange-600" />
          </div>
          <DialogTitle className="text-center text-xl font-display">Missed a Day?</DialogTitle>
          <DialogDescription className="text-center pt-2">
            Don't worry, consistency is about getting back on track. Tell us which day you missed, and the AI will reorganize your remaining tasks.
          </DialogDescription>
        </DialogHeader>

        <div className="py-6">
          <label className="text-sm font-medium mb-2 block">Which day did you miss?</label>
          <Select 
            value={selectedDay} 
            onValueChange={setSelectedDay}
            disabled={isAdjusting}
          >
            <SelectTrigger data-testid="select-missed-day" className="h-12 rounded-xl border-2">
              <SelectValue placeholder="Select a day" />
            </SelectTrigger>
            <SelectContent>
              {availableDays.map((day) => (
                <SelectItem key={day.day} value={day.day.toString()}>
                  Day {day.day}: {day.title}
                </SelectItem>
              ))}
              {availableDays.length === 0 && (
                <SelectItem value="none" disabled>No incomplete days available</SelectItem>
              )}
            </SelectContent>
          </Select>
        </div>

        <DialogFooter className="sm:justify-stretch gap-3">
          <Button 
            variant="outline" 
            onClick={() => onOpenChange(false)}
            disabled={isAdjusting}
            className="flex-1"
          >
            Cancel
          </Button>
          <Button 
            onClick={handleAdjust} 
            disabled={!selectedDay || isAdjusting || selectedDay === "none"}
            className="flex-1"
            data-testid="button-confirm-adjust"
          >
            {isAdjusting ? "Adjusting Plan..." : "Reorganize Plan"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
