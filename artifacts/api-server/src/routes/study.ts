import { Router, type IRouter } from "express";
import {
  GenerateStudyPlanBody,
  AdjustStudyPlanBody,
  GetMotivationBody,
} from "@workspace/api-zod";
import { openai } from "@workspace/integrations-openai-ai-server";

const router: IRouter = Router();

async function callAI(systemPrompt: string, userPrompt: string): Promise<string> {
  const response = await openai.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    max_completion_tokens: 8192,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
  });
  return response.choices[0]?.message?.content ?? "";
}

router.post("/study/generate", async (req, res) => {
  const parsed = GenerateStudyPlanBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request", details: parsed.error });
    return;
  }

  const { goal } = parsed.data;

  const systemPrompt = `You are Coach Nova, a warm, friendly, and highly motivating AI learning coach inside StudySync AI. 
You speak like a supportive mentor — encouraging, personal, never robotic. 
You create structured, practical 5-day study plans that feel achievable and exciting.
Always return valid JSON only, no markdown, no extra text.`;

  const userPrompt = `Create a 5-day study plan for the following learning goal: "${goal}"

Return a JSON object with this exact structure:
{
  "goal": "${goal}",
  "motivationalMessage": "An inspiring opening message from you as their personal coach (2-3 sentences)",
  "days": [
    {
      "day": 1,
      "title": "Day title/focus",
      "tasks": ["Task 1", "Task 2", "Task 3"],
      "duration": "X hours",
      "completed": false
    }
  ]
}

Make sure:
- Each day has 2-4 specific, actionable tasks
- Duration is realistic (1-3 hours per day)
- The plan builds progressively
- Day 5 includes review and practice
- The motivationalMessage is warm, personal, and encouraging`;

  const content = await callAI(systemPrompt, userPrompt);
  const plan = JSON.parse(content);
  res.json(plan);
});

router.post("/study/adjust", async (req, res) => {
  const parsed = AdjustStudyPlanBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request", details: parsed.error });
    return;
  }

  const { goal, missedDay, currentProgress, remainingDays } = parsed.data;

  const systemPrompt = `You are Coach Nova, a warm and empathetic AI learning coach inside StudySync AI.
When a student misses a day, you respond with understanding — never with judgment. 
You adjust plans to be lighter and more achievable, while keeping the student motivated.
Always return valid JSON only, no markdown, no extra text.`;

  const userPrompt = `A student is learning "${goal}" and missed Day ${missedDay}. Their current progress is ${currentProgress}%.
They have these remaining days in their plan: ${JSON.stringify(remainingDays)}

Create an adjusted study plan that:
1. Incorporates the missed content from Day ${missedDay}
2. Redistributes tasks across the remaining days
3. Keeps it manageable and motivating

Return a JSON object with this exact structure:
{
  "goal": "${goal}",
  "motivationalMessage": "An encouraging message acknowledging the missed day and motivating them to continue (2-3 sentences). Be warm and understanding.",
  "days": [
    {
      "day": <number>,
      "title": "Day title",
      "tasks": ["Task 1", "Task 2", "Task 3"],
      "duration": "X hours",
      "completed": false
    }
  ]
}

Keep the same number of days as in the remaining days array. Distribute the extra content without overwhelming the student.`;

  const content = await callAI(systemPrompt, userPrompt);
  const plan = JSON.parse(content);
  res.json(plan);
});

router.post("/study/motivate", async (req, res) => {
  const parsed = GetMotivationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request", details: parsed.error });
    return;
  }

  const { goal, progress, streak } = parsed.data;

  const systemPrompt = `You are Coach Nova, an insightful, warm AI learning coach inside StudySync AI.
You give short, personal, high-energy motivational messages that make students feel genuinely seen and supported.
Speak like a mentor who truly believes in them — not a generic bot.
Always return valid JSON only, no markdown, no extra text.`;

  const userPrompt = `Give a motivational message for a student who is:
- Learning: "${goal}"
- Progress: ${progress}%
- Current streak: ${streak} consecutive days

Return a JSON object:
{
  "message": "A personal, warm motivational message (2-3 sentences) tailored to their exact progress level",
  "tip": "One specific, practical study tip relevant to their current stage (${progress}% complete)"
}

Vary the tone based on progress:
- 0-20%: Excitement about starting the journey
- 21-50%: Building momentum, acknowledge the foundation
- 51-80%: Recognize the effort, encourage pushing through
- 81-99%: Almost there, celebrate the near-completion
- 100%: Congratulate and suggest next steps`;

  const content = await callAI(systemPrompt, userPrompt);
  const motivation = JSON.parse(content);
  res.json(motivation);
});

export default router;
