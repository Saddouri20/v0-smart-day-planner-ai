import { TaskInput } from "@/components/task-input"
import { Sparkles } from "lucide-react"

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-secondary/20">
      <div className="container mx-auto px-4 py-8 md:py-16">
        <div className="mx-auto max-w-3xl">
          {/* Header */}
          <div className="mb-8 text-center md:mb-12">
            <div className="mb-4 inline-flex items-center justify-center gap-2 rounded-full bg-primary/10 px-4 py-2">
              <Sparkles className="h-5 w-5 text-primary" />
              <span className="text-sm font-medium text-primary">AI-Powered Planning</span>
            </div>
            <h1 className="mb-4 text-balance text-4xl font-bold tracking-tight md:text-5xl lg:text-6xl">
              Plan Your Day{" "}
              <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                Intelligently
              </span>
            </h1>
            <p className="text-pretty text-lg text-muted-foreground md:text-xl">
              Tell us what you need to do, and we'll create a personalized schedule that matches your energy and
              available time.
            </p>
          </div>

          {/* Task Input Component */}
          <TaskInput />
        </div>
      </div>
    </div>
  )
}
