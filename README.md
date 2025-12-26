# Smart Day Planner AI

An intelligent day planning application that uses AI to create personalized schedules based on your tasks, energy levels, and available time.

## Features

- **AI-Powered Planning**: Generates optimized daily schedules using advanced AI
- **Task Management**: Add tasks with difficulty levels and deadlines
- **Energy-Based Scheduling**: Matches tasks to your energy level (low/medium/high)
- **Time-Aware**: Creates realistic schedules within your available time
- **Interactive Progress Tracking**: Check off tasks as you complete them
- **Three-Period Organization**: Morning, Afternoon, and Evening planning
- **Productivity Tips**: Personalized advice for better time management
- **Mobile-Friendly**: Responsive design that works on all devices

## Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript
- **Styling**: Tailwind CSS v4, shadcn/ui components
- **AI**: Vercel AI SDK with OpenAI GPT-4o-mini
- **Deployment**: Vercel

## Project Structure

```
├── app/
│   ├── page.tsx              # Home page with task input
│   ├── plan/
│   │   └── page.tsx          # Generated plan display
│   ├── api/
│   │   └── generate-plan/
│   │       └── route.ts      # AI plan generation endpoint
│   ├── layout.tsx            # Root layout
│   └── globals.css           # Global styles & theme
├── components/
│   ├── task-input.tsx        # Task input form component
│   └── ui/                   # shadcn/ui components
├── lib/
│   └── utils.ts              # Utility functions
└── README.md
```

## How It Works

### 1. User Input
Users provide:
- List of tasks with difficulty levels (easy/medium/hard)
- Optional deadlines for tasks
- Current energy level (low/medium/high)
- Available time for the day (1-16 hours)

### 2. AI Processing
The application sends a structured prompt to OpenAI's GPT-4o-mini that includes:
- User's tasks and preferences
- Scheduling constraints and best practices
- Instructions for optimal time management

### 3. Schedule Generation
The AI generates a JSON response containing:
- Tasks organized by time period (Morning/Afternoon/Evening)
- Start and end times for each task
- Duration estimates
- Task-specific tips
- Overall productivity advice

### 4. Interactive Display
Users receive:
- Visual schedule organized by time periods
- Progress tracking with completion percentage
- Ability to mark tasks as complete
- Printable schedule
- Option to plan another day

## AI Prompt Strategy

The AI prompt includes several key components:

**Prioritization Rules:**
- Urgent tasks with deadlines scheduled first
- Hard tasks matched to high-energy periods
- Easy tasks scheduled when energy is lower

**Realistic Scheduling:**
- Buffer time between tasks
- 10-15 minute breaks
- No overloading (respects available time)
- Large tasks broken into smaller steps

**Energy Optimization:**
- High energy: Challenging work early
- Medium energy: Balanced distribution
- Low energy: Lighter tasks, more breaks

**Smart Distribution:**
- Morning (8AM-12PM): Peak performance tasks
- Afternoon (12PM-5PM): Steady work
- Evening (5PM-9PM): Lighter tasks

## API Endpoint

### POST `/api/generate-plan`

**Request Body:**
```json
{
  "tasks": [
    {
      "id": "1234567890",
      "text": "Write project proposal",
      "difficulty": "hard",
      "deadline": "2025-01-15T14:00:00"
    }
  ],
  "energyLevel": "high",
  "availableTime": 8
}
```

**Response:**
```json
{
  "plan": {
    "periods": [...],
    "totalTasks": 5,
    "totalTime": 8,
    "productivityTip": "...",
    "breakdown": "..."
  }
}
```

## Sample Test Input

**Tasks:**
1. Write project proposal - Difficulty: hard, Deadline: Today 2PM
2. Review team code - Difficulty: medium
3. Respond to emails - Difficulty: easy
4. Attend standup meeting - Difficulty: easy, Deadline: Today 10AM
5. Exercise - Difficulty: medium

**Energy Level:** High

**Available Time:** 8 hours

**Expected Output:**
- Morning: Standup (10AM), Write proposal (high priority)
- Afternoon: Review code, Exercise
- Evening: Respond to emails

## Getting Started

### Prerequisites
- Node.js 18+ installed
- OpenAI API key (via Vercel AI Gateway)

### Installation

1. Clone or download the project
2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000)

### Deployment

Deploy to Vercel with one click:
```bash
vercel
```

The AI Gateway is automatically configured - no additional setup needed!

## Features Explained

### Task Input
- Add unlimited tasks
- Set difficulty for each task
- Optional deadline tracking
- Easy task management (add/remove)

### Energy Level Selection
- Low: More breaks, easier tasks prioritized
- Medium: Balanced task distribution
- High: Challenging tasks when energy is peak

### Smart Scheduling
- Respects deadlines
- Matches difficulty to energy
- Includes buffer time
- Prevents overload

### Progress Tracking
- Click tasks to mark complete
- Visual progress bar
- Encouraging messages
- Completion percentage

## Error Handling

- Missing input validation
- AI response parsing with fallback
- Network error handling
- Session management

## Future Enhancements

- Save schedules to database
- Recurring tasks
- Calendar integration
- Team scheduling
- Analytics and insights
- Custom time blocks
- Task templates

## Demo Presentation Tips

1. **Show the Problem**: "Planning your day is hard - too many tasks, limited time"
2. **Demonstrate Input**: Add 5-6 varied tasks with different difficulties
3. **Highlight Intelligence**: "AI considers energy, urgency, and realistic timing"
4. **Showcase Output**: Walk through the generated schedule
5. **Interact**: Mark tasks complete, show progress tracking
6. **Emphasize UX**: Clean design, mobile-friendly, intuitive

## License

MIT

## Credits

Built with v0 by Vercel - An AI-powered development assistant
