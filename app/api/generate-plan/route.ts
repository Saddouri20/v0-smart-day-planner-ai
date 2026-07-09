import { NextResponse } from "next/server"
import { generateText } from "ai"

interface Task {
  id: string
  text: string
  deadline?: string
  difficulty: "easy" | "medium" | "hard"
}

interface RequestBody {
  tasks: Task[]
  energyLevel: "low" | "medium" | "high"
  availableTime: number
}

export async function POST(req: Request) {
  try {
    const body: RequestBody = await req.json()
    const { tasks, energyLevel, availableTime } = body

    console.log("[v0] Received request:", { taskCount: tasks.length, energyLevel, availableTime })

    // Validate input
    if (!tasks || tasks.length === 0) {
      return NextResponse.json({ error: "No tasks provided" }, { status: 400 })
    }

    if (availableTime < 1 || availableTime > 16) {
      return NextResponse.json({ error: "Available time must be between 1 and 16 hours" }, { status: 400 })
    }

    let plan
    try {
      // Build the AI prompt
      const prompt = buildPrompt(tasks, energyLevel, availableTime)

      // Call AI to generate the plan
      const { text } = await generateText({
        model: "openai/gpt-4o-mini",
        prompt,
        temperature: 0.7,
      })

      // Parse the AI response
      plan = parseAIResponse(text, tasks.length, availableTime)
      console.log("[v0] AI plan generated successfully")
    } catch (aiError: any) {
      console.log("[v0] AI generation failed, using smart algorithm fallback:", aiError.message)
      plan = createSmartPlan(tasks, energyLevel, availableTime)
    }

    return NextResponse.json({ plan })
  } catch (error: any) {
    console.error("[v0] Error generating plan:", error.message || error)
    return NextResponse.json({ error: "Failed to generate plan. Please try again." }, { status: 500 })
  }
}

function buildPrompt(tasks: Task[], energyLevel: string, availableTime: number): string {
  const taskList = tasks
    .map((task, idx) => {
      const deadlineStr = task.deadline ? ` (Deadline: ${new Date(task.deadline).toLocaleString()})` : ""
      return `${idx + 1}. ${task.text} - Difficulty: ${task.difficulty}${deadlineStr}`
    })
    .join("\n")

  return `You are an expert productivity coach and time management AI assistant. Your goal is to create an optimized, realistic daily schedule.

USER PROFILE:
- Energy Level: ${energyLevel}
- Available Time: ${availableTime} hours
- Number of Tasks: ${tasks.length}

TASKS TO SCHEDULE:
${taskList}

INSTRUCTIONS:
1. **Prioritize by urgency and deadlines** - Tasks with deadlines should be scheduled first, especially if they're approaching soon
2. **Match difficulty to energy** - For ${energyLevel} energy:
   ${
     energyLevel === "high"
       ? "- Schedule hard tasks early when energy is peak\n   - Tackle challenging work first"
       : energyLevel === "medium"
         ? "- Balance hard and easy tasks throughout the day\n   - Alternate between challenging and lighter tasks"
         : "- Schedule easier tasks when possible\n   - Break hard tasks into smaller steps\n   - Include more frequent breaks"
   }
3. **Be realistic** - Don't overpack the schedule. Include buffer time between tasks
4. **Break large tasks** - If a task would take more than 2 hours, suggest breaking it into smaller steps
5. **Add rest periods** - Include 10-15 minute breaks between major tasks
6. **Distribute across day** - Organize into Morning (8AM-12PM), Afternoon (12PM-5PM), Evening (5PM-9PM)

OUTPUT FORMAT (JSON):
{
  "periods": [
    {
      "period": "Morning",
      "tasks": [
        {
          "task": "Task name",
          "startTime": "8:00 AM",
          "endTime": "10:00 AM",
          "duration": 2,
          "difficulty": "hard",
          "tips": "Quick tip for completing this task effectively"
        }
      ],
      "totalTime": 4
    }
  ],
  "totalTasks": ${tasks.length},
  "totalTime": ${availableTime},
  "productivityTip": "One actionable productivity tip for the day",
  "breakdown": "Brief explanation of how you organized their day"
}

Important: Return ONLY valid JSON, no markdown formatting or additional text.`
}

function parseAIResponse(text: string, totalTasks: number, totalTime: number) {
  try {
    // Clean up the response - remove markdown code blocks if present
    let cleanText = text.trim()
    if (cleanText.startsWith("```json")) {
      cleanText = cleanText.replace(/```json\n?/g, "").replace(/```\n?/g, "")
    } else if (cleanText.startsWith("```")) {
      cleanText = cleanText.replace(/```\n?/g, "")
    }

    const parsed = JSON.parse(cleanText)

    // Ensure the response has the expected structure
    if (!parsed.periods || !Array.isArray(parsed.periods)) {
      throw new Error("Invalid response structure")
    }

    return {
      periods: parsed.periods,
      totalTasks: parsed.totalTasks || totalTasks,
      totalTime: parsed.totalTime || totalTime,
      productivityTip: parsed.productivityTip || "Take regular breaks to maintain focus and energy throughout the day.",
      breakdown: parsed.breakdown || "Your day has been optimized based on your energy level and task priorities.",
    }
  } catch (error) {
    console.error("[v0] Failed to parse AI response:", error)
    // Return a fallback simple plan
    return createFallbackPlan(totalTasks, totalTime)
  }
}

function createFallbackPlan(totalTasks: number, totalTime: number) {
  return {
    periods: [
      {
        period: "Morning",
        tasks: [
          {
            task: "Start with your highest priority task",
            startTime: "8:00 AM",
            endTime: "10:00 AM",
            duration: 2,
            difficulty: "medium",
            tips: "Begin with a clear goal in mind",
          },
        ],
        totalTime: 2,
      },
      {
        period: "Afternoon",
        tasks: [
          {
            task: "Continue with remaining tasks",
            startTime: "1:00 PM",
            endTime: "4:00 PM",
            duration: 3,
            difficulty: "medium",
            tips: "Take breaks between tasks",
          },
        ],
        totalTime: 3,
      },
      {
        period: "Evening",
        tasks: [
          {
            task: "Wrap up easier tasks",
            startTime: "5:00 PM",
            endTime: "7:00 PM",
            duration: 2,
            difficulty: "easy",
            tips: "End the day with lighter work",
          },
        ],
        totalTime: 2,
      },
    ],
    totalTasks,
    totalTime,
    productivityTip: "Focus on one task at a time and take regular breaks to maintain productivity.",
    breakdown: "We've created a balanced schedule for your day. Adjust as needed!",
  }
}

function createSmartPlan(tasks: Task[], energyLevel: string, availableTime: number) {
  // Sort tasks by priority: deadline first, then difficulty
  const sortedTasks = [...tasks].sort((a, b) => {
    // Tasks with deadlines come first
    if (a.deadline && !b.deadline) return -1
    if (!a.deadline && b.deadline) return 1
    if (a.deadline && b.deadline) {
      const aTime = new Date(a.deadline).getTime()
      const bTime = new Date(b.deadline).getTime()
      if (aTime !== bTime) return aTime - bTime
    }

    // Then sort by difficulty based on energy level
    const difficultyOrder = { easy: 1, medium: 2, hard: 3 }
    if (energyLevel === "high") {
      // High energy: tackle hard tasks first
      return difficultyOrder[b.difficulty] - difficultyOrder[a.difficulty]
    } else if (energyLevel === "low") {
      // Low energy: easy tasks first
      return difficultyOrder[a.difficulty] - difficultyOrder[b.difficulty]
    }
    // Medium energy: alternate (already mixed from original order)
    return 0
  })

  // Estimate time per task based on difficulty
  const timeEstimates = {
    easy: 0.75, // 45 minutes
    medium: 1.5, // 1.5 hours
    hard: 2.5, // 2.5 hours
  }

  // Distribute tasks across periods
  const periods = [
    { period: "Morning", startHour: 8, endHour: 12, tasks: [] as any[], totalTime: 0 },
    { period: "Afternoon", startHour: 13, endHour: 17, tasks: [] as any[], totalTime: 0 },
    { period: "Evening", startHour: 17, endHour: 21, tasks: [] as any[], totalTime: 0 },
  ]

  let currentPeriodIndex = 0
  let currentTime = periods[0].startHour
  const breakTime = 0.25 // 15 minutes between tasks

  for (const task of sortedTasks) {
    if (currentPeriodIndex >= periods.length) break

    const estimatedTime = timeEstimates[task.difficulty]
    const currentPeriod = periods[currentPeriodIndex]

    // Check if task fits in current period
    if (currentTime + estimatedTime > currentPeriod.endHour) {
      // Move to next period
      currentPeriodIndex++
      if (currentPeriodIndex >= periods.length) break
      currentTime = periods[currentPeriodIndex].startHour
    }

    // Add task to current period
    const startHour = Math.floor(currentTime)
    const startMin = Math.round((currentTime % 1) * 60)
    const endTime = currentTime + estimatedTime
    const endHour = Math.floor(endTime)
    const endMin = Math.round((endTime % 1) * 60)

    const formatTime = (hour: number, min: number) => {
      const period = hour >= 12 ? "PM" : "AM"
      const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour
      return `${displayHour}:${min.toString().padStart(2, "0")} ${period}`
    }

    const tips = {
      easy: "Quick win! Get this done efficiently.",
      medium: "Take your time and stay focused.",
      hard: "Break this into smaller steps if needed. Take short breaks.",
    }

    periods[currentPeriodIndex].tasks.push({
      task: task.text,
      startTime: formatTime(startHour, startMin),
      endTime: formatTime(endHour, endMin),
      duration: estimatedTime,
      difficulty: task.difficulty,
      tips: task.deadline
        ? `Priority: Due ${new Date(task.deadline).toLocaleDateString()}. ${tips[task.difficulty]}`
        : tips[task.difficulty],
    })

    periods[currentPeriodIndex].totalTime += estimatedTime
    currentTime = endTime + breakTime // Add break between tasks
  }

  // Filter out empty periods and round total times
  const filledPeriods = periods
    .filter((p) => p.tasks.length > 0)
    .map((p) => ({
      period: p.period,
      tasks: p.tasks,
      totalTime: Math.round(p.totalTime * 10) / 10,
    }))

  const totalScheduledTime = filledPeriods.reduce((sum, p) => sum + p.totalTime, 0)

  const energyTips = {
    high: "You have great energy today! Tackle your hardest tasks early while you're at your peak.",
    medium: "Balance is key. Alternate between challenging and easier tasks to maintain steady progress.",
    low: "Be gentle with yourself. Focus on easier tasks and take plenty of breaks to preserve energy.",
  }

  return {
    periods: filledPeriods,
    totalTasks: sortedTasks.length,
    totalTime: Math.round(totalScheduledTime * 10) / 10,
    productivityTip: energyTips[energyLevel],
    breakdown: `I've organized your ${sortedTasks.length} tasks across ${filledPeriods.length} periods, prioritizing ${sortedTasks.filter((t) => t.deadline).length > 0 ? "deadline-sensitive tasks" : "by difficulty"} to match your ${energyLevel} energy level.`,
  }
}
