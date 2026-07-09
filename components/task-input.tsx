"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Input } from "@/components/ui/input"
import { Calendar, Battery, Clock, Sparkles, Plus, X } from "lucide-react"
import { cn } from "@/lib/utils"

interface Task {
  id: string
  text: string
  deadline?: string
  difficulty: "easy" | "medium" | "hard"
}

export function TaskInput() {
  const router = useRouter()
  const [tasks, setTasks] = useState<Task[]>([])
  const [currentTask, setCurrentTask] = useState("")
  const [currentDeadline, setCurrentDeadline] = useState("")
  const [currentDifficulty, setCurrentDifficulty] = useState<"easy" | "medium" | "hard">("medium")
  const [energyLevel, setEnergyLevel] = useState<"low" | "medium" | "high">("medium")
  const [availableTime, setAvailableTime] = useState("8")
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const addTask = () => {
    if (!currentTask.trim()) return

    const newTask: Task = {
      id: Date.now().toString(),
      text: currentTask,
      deadline: currentDeadline || undefined,
      difficulty: currentDifficulty,
    }

    setTasks([...tasks, newTask])
    setCurrentTask("")
    setCurrentDeadline("")
    setCurrentDifficulty("medium")
  }

  const removeTask = (id: string) => {
    setTasks(tasks.filter((task) => task.id !== id))
  }

  const handleGenerate = async () => {
    if (tasks.length === 0) return

    setIsGenerating(true)
    setError(null)

    try {
      console.log("[v0] Sending tasks to API:", tasks)
      const response = await fetch("/api/generate-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tasks,
          energyLevel,
          availableTime: Number.parseInt(availableTime),
        }),
      })

      const data = await response.json()
      console.log("[v0] API response:", data)

      if (response.ok) {
        sessionStorage.setItem("dailyPlan", JSON.stringify(data.plan))
        console.log("[v0] Plan saved, navigating to /plan")
        router.push("/plan")
      } else {
        const errorMessage = data.error || "Failed to generate plan. Please try again."
        console.error("[v0] API error:", errorMessage)
        setError(errorMessage)
      }
    } catch (error) {
      console.error("[v0] Error generating plan:", error)
      setError("Network error. Please check your connection and try again.")
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <Card className="shadow-xl">
      <CardHeader>
        <CardTitle className="text-2xl">What's on your plate today?</CardTitle>
        <CardDescription>Add your tasks and we'll organize them perfectly for you</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {error && (
          <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
            <p className="font-medium">Error</p>
            <p className="mt-1">{error}</p>
          </div>
        )}

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="task">Task</Label>
            <Textarea
              id="task"
              placeholder="e.g., Write project proposal, Review code, Exercise..."
              value={currentTask}
              onChange={(e) => setCurrentTask(e.target.value)}
              className="min-h-[80px] resize-none"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault()
                  addTask()
                }
              }}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="deadline">Deadline (optional)</Label>
              <Input
                id="deadline"
                type="datetime-local"
                value={currentDeadline}
                onChange={(e) => setCurrentDeadline(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>Task Difficulty</Label>
              <RadioGroup value={currentDifficulty} onValueChange={(v) => setCurrentDifficulty(v as any)}>
                <div className="flex gap-2">
                  {(["easy", "medium", "hard"] as const).map((level) => (
                    <label
                      key={level}
                      className={cn(
                        "flex flex-1 cursor-pointer items-center justify-center rounded-lg border-2 p-3 transition-all",
                        currentDifficulty === level
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-primary/50",
                      )}
                    >
                      <RadioGroupItem value={level} className="sr-only" />
                      <span className="text-sm font-medium capitalize">{level}</span>
                    </label>
                  ))}
                </div>
              </RadioGroup>
            </div>
          </div>

          <Button onClick={addTask} className="w-full bg-transparent" variant="outline" disabled={!currentTask.trim()}>
            <Plus className="mr-2 h-4 w-4" />
            Add Task
          </Button>
        </div>

        {tasks.length > 0 && (
          <div className="space-y-2">
            <Label>Your Tasks ({tasks.length})</Label>
            <div className="space-y-2">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-start gap-3 rounded-lg border bg-card p-3 transition-all hover:shadow-md"
                >
                  <div className="flex-1 space-y-1">
                    <p className="text-sm font-medium leading-relaxed">{task.text}</p>
                    <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5",
                          task.difficulty === "easy" &&
                            "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
                          task.difficulty === "medium" &&
                            "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
                          task.difficulty === "hard" && "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
                        )}
                      >
                        {task.difficulty}
                      </span>
                      {task.deadline && (
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(task.deadline).toLocaleString("en-US", {
                            month: "short",
                            day: "numeric",
                            hour: "numeric",
                            minute: "2-digit",
                          })}
                        </span>
                      )}
                    </div>
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 text-muted-foreground hover:text-destructive"
                    onClick={() => removeTask(task.id)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-2">
          <Label className="flex items-center gap-2">
            <Battery className="h-4 w-4 text-primary" />
            Energy Level
          </Label>
          <RadioGroup value={energyLevel} onValueChange={(v) => setEnergyLevel(v as any)}>
            <div className="grid grid-cols-3 gap-3">
              {(["low", "medium", "high"] as const).map((level) => (
                <label
                  key={level}
                  className={cn(
                    "flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 p-4 transition-all",
                    energyLevel === level ? "border-primary bg-primary/5" : "border-border hover:border-primary/50",
                  )}
                >
                  <RadioGroupItem value={level} className="sr-only" />
                  <Battery
                    className={cn(
                      "mb-2 h-6 w-6",
                      level === "low" && "text-red-500",
                      level === "medium" && "text-yellow-500",
                      level === "high" && "text-green-500",
                    )}
                  />
                  <span className="text-sm font-medium capitalize">{level}</span>
                </label>
              ))}
            </div>
          </RadioGroup>
        </div>

        <div className="space-y-2">
          <Label htmlFor="time" className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-primary" />
            Available Time (hours)
          </Label>
          <Input
            id="time"
            type="number"
            min="1"
            max="16"
            value={availableTime}
            onChange={(e) => setAvailableTime(e.target.value)}
            className="text-lg font-semibold"
          />
        </div>

        <Button
          size="lg"
          className="w-full text-lg"
          onClick={handleGenerate}
          disabled={tasks.length === 0 || isGenerating}
        >
          {isGenerating ? (
            <>
              <div className="mr-2 h-5 w-5 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
              Generating Your Perfect Day...
            </>
          ) : (
            <>
              <Sparkles className="mr-2 h-5 w-5" />
              Generate My Day
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  )
}
