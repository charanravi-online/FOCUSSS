"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Play, Pause, RotateCcw } from "lucide-react"

type TimerState = "idle" | "work" | "break" | "paused"

export function PomodoroTimer() {
  const [timeLeft, setTimeLeft] = useState(25 * 60) // 25 minutes in seconds
  const [timerState, setTimerState] = useState<TimerState>("idle")
  const [isRunning, setIsRunning] = useState(false)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  const workDuration = 25 * 60 // 25 minutes
  const breakDuration = 5 * 60 // 5 minutes

  useEffect(() => {
    if (typeof window !== "undefined") {
      // Create a simple beep sound using Web Audio API
      const createBeep = () => {
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
        const oscillator = audioContext.createOscillator()
        const gainNode = audioContext.createGain()

        oscillator.connect(gainNode)
        gainNode.connect(audioContext.destination)

        oscillator.frequency.value = 800
        oscillator.type = "sine"

        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime)
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5)

        oscillator.start(audioContext.currentTime)
        oscillator.stop(audioContext.currentTime + 0.5)
      }

      audioRef.current = { play: createBeep } as any
    }
  }, [])

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => prev - 1)
      }, 1000)
    } else if (timeLeft === 0) {
      // Timer finished
      audioRef.current?.play()

      if (timerState === "work") {
        setTimerState("break")
        setTimeLeft(breakDuration)
      } else if (timerState === "break") {
        setTimerState("work")
        setTimeLeft(workDuration)
      }

      setIsRunning(false)
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [isRunning, timeLeft, timerState, workDuration, breakDuration])

  const startTimer = () => {
    if (timerState === "idle") {
      setTimerState("work")
    }
    setIsRunning(true)
  }

  const pauseTimer = () => {
    setIsRunning(false)
  }

  const resetTimer = () => {
    setIsRunning(false)
    setTimerState("idle")
    setTimeLeft(workDuration)
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const progress =
    timerState === "work"
      ? ((workDuration - timeLeft) / workDuration) * 100
      : ((breakDuration - timeLeft) / breakDuration) * 100

  const getStateLabel = () => {
    switch (timerState) {
      case "work":
        return "Focus Time"
      case "break":
        return "Break Time"
      default:
        return "Ready to Focus"
    }
  }

  const getStateColor = () => {
    return timerState === "break" ? "bg-muted" : "bg-card"
  }

  return (
    <div
      className={`min-h-screen flex flex-col items-center justify-center px-4 py-8 transition-colors duration-700 ${getStateColor()}`}
    >
      <div className="mb-8 text-center">
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-foreground tracking-tight">
          FOCUSSS
          
        </h1>
        <p className="text-sm text-muted-foreground mt-2 font-medium">⚡⚡⚡</p>
      </div>

      <Card className="w-full max-w-sm sm:max-w-md mx-auto p-6 sm:p-8 text-center shadow-lg border-0 bg-card/80 backdrop-blur-sm">
        <div className="relative w-56 h-56 sm:w-64 sm:h-64 mx-auto mb-6 sm:mb-8">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
            {/* Background circle */}
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="text-border opacity-20"
            />
            {/* Progress circle */}
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 45}`}
              strokeDashoffset={`${2 * Math.PI * 45 * (1 - progress / 100)}`}
              className={`transition-all duration-1000 ease-out ${
                timerState === "break" ? "text-accent" : "text-primary"
              }`}
            />
          </svg>

          {/* Timer display */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="font-serif text-3xl sm:text-4xl font-bold mb-2 tabular-nums">{formatTime(timeLeft)}</div>
            <div className="text-xs sm:text-sm font-medium text-muted-foreground uppercase tracking-wider">
              {getStateLabel()}
            </div>
          </div>
        </div>

        <div className="flex justify-center gap-3 sm:gap-4">
          {!isRunning ? (
            <Button
              onClick={startTimer}
              size="lg"
              className="px-6 sm:px-8 py-3 rounded-full font-medium transition-all duration-200 hover:scale-105 active:scale-95 text-sm sm:text-base"
            >
              <Play className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
              {timerState === "idle" ? "Start Focus" : "Resume"}
            </Button>
          ) : (
            <Button
              onClick={pauseTimer}
              variant="secondary"
              size="lg"
              className="px-6 sm:px-8 py-3 rounded-full font-medium transition-all duration-200 hover:scale-105 active:scale-95 text-sm sm:text-base"
            >
              <Pause className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
              Pause
            </Button>
          )}

          <Button
            onClick={resetTimer}
            variant="outline"
            size="lg"
            className="px-5 sm:px-6 py-3 rounded-full font-medium transition-all duration-200 hover:scale-105 active:scale-95 bg-transparent"
          >
            <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5" />
          </Button>
        </div>

        {/* Instructions */}
        {timerState === "idle" && (
          <p className="text-xs sm:text-sm text-muted-foreground mt-4 sm:mt-6 leading-relaxed px-2">
            Focus for 25 minutes, then take a 5-minute break.
            <br />
            Click start when you're ready to begin.
          </p>
        )}
      </Card>
    </div>
  )
}
