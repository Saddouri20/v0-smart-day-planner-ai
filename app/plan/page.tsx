"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { ArrowLeft, Sunrise, Sun, Moon, Clock, Zap, CheckCircle2, Lightbulb } from "lucide-react"
import { cn } from "@/lib/utils"

interface ScheduledTask {
  task: string
  startTime: string
  endTime: string
  duration: number
  difficulty: string
  tips?: string
}

interface PeriodPlan {
  period: "Morning" | "Afternoon" | "Evening"
  tasks: ScheduledTask[]
  totalTime: number
}

interface DailyPlan {
  periods: PeriodPlan[]
  totalTasks: number
  totalTime: number
  productivityTip: string
  breakdown: string
}

export default function PlanPage() {
  const router = useRouter()
  const [plan, setPlan] = useState<DailyPlan | null>(null)
  const [completedTasks, setCompletedTasks] = useState<Set<string>>(new Set())

  useEffect(() => {
    const storedPlan = sessionStorage.getItem("dailyPlan")
    if (storedPlan) {
      setPlan(JSON.parse(storedPlan))
    } else {
      router.push("/")
    }
  }, [router])

  if (!plan) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  const toggleTask = (taskKey: string) => {
    setCompletedTasks((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(taskKey)) {
        newSet.delete(taskKey)
      } else {
        newSet.add(taskKey)
      }
      return newSet
    })
  }

  const completionPercentage = (completedTasks.size / plan.totalTasks) * 100

  const getPeriodIcon = (period: string) => {
    switch (period) {
      case "Morning":
        return <Sunrise className="h-5 w-5" />
      case "Afternoon":
        return <Sun className="h-5 w-5" />
      case "Evening":
        return <Moon className="h-5 w-5" />
      default:
        return <Clock className="h-5 w-5" />
    }
  }

  const getPeriodColor = (period: string) => {
    switch (period) {
      case "Morning":
        return "from-amber-500/20 to-orange-500/20 border-amber-500/30"
      case "Afternoon":
        return "from-blue-500/20 to-cyan-500/20 border-blue-500/30"
      case "Evening":
        return "from-indigo-500/20 to-purple-500/20 border-indigo-500/30"
      default:
        return "from-gray-500/20 to-gray-600/20 border-gray-500/30"
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-secondary/20">
      <div className="container mx-auto px-4 py-8">
        <div className="mx-auto max-w-5xl">
          {/* Header */}
          <div className="mb-8">
            <Button variant="ghost" onClick={() => router.push("/")} className="mb-4">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Planning
            </Button>

            <div className="mb-6 rounded-xl border bg-card p-6 shadow-lg">
              <h1 className="mb-2 text-3xl font-bold">Your Intelligent Day Plan</h1>
              <p className="mb-4 text-muted-foreground">
                {plan.breakdown || "We've optimized your schedule based on your energy and priorities"}
              </p>

              {/* Progress Bar */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">Daily Progress</span>
                  <span className="text-muted-foreground">
                    {completedTasks.size} / {plan.totalTasks} tasks
                  </span>
                </div>
                <Progress value={completionPercentage} className="h-3" />
                <p className="text-xs text-muted-foreground">
                  {completionPercentage === 100
                    ? "Amazing! You've completed all tasks!"
                    : completionPercentage > 50
                      ? "Great progress! Keep it up!"
                      : "You've got this! One task at a time."}
                </p>
              </div>
            </div>
          </div>

          {/* Time Periods */}
          <div className="space-y-6">
            {plan.periods.map((periodPlan, periodIdx) => (
              <Card
                key={periodIdx}
                className={cn(
                  "overflow-hidden border-2 shadow-lg bg-gradient-to-br",
                  getPeriodColor(periodPlan.period),
                )}
              >
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="rounded-full bg-background/80 p-2">{getPeriodIcon(periodPlan.period)}</div>
                      <div>
                        <CardTitle className="text-2xl">{periodPlan.period}</CardTitle>
                        <CardDescription>{periodPlan.totalTime} hours scheduled</CardDescription>
                      </div>
                    </div>
                    <div className="rounded-full bg-background/80 px-3 py-1 text-sm font-semibold">
                      {periodPlan.tasks.length} {periodPlan.tasks.length === 1 ? "task" : "tasks"}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {periodPlan.tasks.map((task, taskIdx) => {
                    const taskKey = `${periodIdx}-${taskIdx}`
                    const isCompleted = completedTasks.has(taskKey)

                    return (
                      <div
                        key={taskIdx}
                        className={cn(
                          "group cursor-pointer rounded-lg border bg-card p-4 transition-all hover:shadow-md",
                          isCompleted && "opacity-60",
                        )}
                        onClick={() => toggleTask(taskKey)}
                      >
                        <div className="flex items-start gap-3">
                          <button
                            className={cn(
                              "mt-0.5 flex h-6 w-6 items-center justify-center rounded-full border-2 transition-all",
                              isCompleted
                                ? "border-primary bg-primary text-primary-foreground"
                                : "border-muted-foreground/30 hover:border-primary",
                            )}
                          >
                            {isCompleted && <CheckCircle2 className="h-4 w-4" />}
                          </button>

                          <div className="flex-1">
                            <div className="mb-2 flex flex-wrap items-center gap-2">
                              <h3
                                className={cn("text-base font-semibold leading-relaxed", isCompleted && "line-through")}
                              >
                                {task.task}
                              </h3>
                              <span
                                className={cn(
                                  "rounded-full px-2 py-0.5 text-xs font-medium",
                                  task.difficulty === "easy" &&
                                    "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
                                  task.difficulty === "medium" &&
                                    "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
                                  task.difficulty === "hard" &&
                                    "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
                                )}
                              >
                                {task.difficulty}
                              </span>
                            </div>

                            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Clock className="h-4 w-4" />
                                {task.startTime} - {task.endTime}
                              </span>
                              <span className="flex items-center gap-1">
                                <Zap className="h-4 w-4" />
                                {task.duration}h
                              </span>
                            </div>

                            {task.tips && <p className="mt-2 text-sm italic text-muted-foreground">💡 {task.tips}</p>}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Productivity Tip */}
          <Card className="mt-8 border-2 border-accent/30 bg-gradient-to-br from-accent/5 to-accent/10 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-accent" />
                Productivity Tip
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="leading-relaxed text-card-foreground">{plan.productivityTip}</p>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button size="lg" className="flex-1" onClick={() => router.push("/")}>
              Plan Another Day
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="flex-1 bg-transparent"
              onClick={() => {
                window.print()
              }}
            >
              Print Schedule
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
