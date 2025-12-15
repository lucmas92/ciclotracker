import type { CycleEvent } from '@/types/Cycle.ts'

interface CycleData {
  startDate: Date
  endDate: Date
  flowDates: Date[]
  duration: number // durata flusso
  cycleInterval?: number // distanza dall'inizio precedente
}

export interface CycleStats {
  cyclesCount: number
  avgCycleInterval: number // ← intervalli tra INIZI
  avgFlowDuration: number
  stdDevInterval: number
  minInterval: number
  maxInterval: number
}

export interface CyclePrediction {
  cycleNumber: number
  predictedStart: Date
  predictedEnd: Date
  confidenceWindow: { start: Date; end: Date }
  ovulationWindow: { start: Date; end: Date }
  probability: number
}

export class CyclePredictionService {
  private cycles: CycleData[] = []

  constructor(events: CycleEvent[]) {
    this.parseEvents(events)
    this.calculateIntervals()
  }

  private parseEvents(events: CycleEvent[]): void {
    const sortedEvents = events.sort(
      (a, b) => new Date(a.event_date).getTime() - new Date(b.event_date).getTime(),
    )

    let currentCycle: Partial<CycleData> | null = null
    const cycles: CycleData[] = []

    for (const event of sortedEvents) {
      if (event.event_type === 'start') {
        if (currentCycle) {
          cycles.push(this.completeCycle(currentCycle as CycleData))
        }
        currentCycle = {
          startDate: new Date(event.event_date),
          flowDates: [],
        }
      } else if (currentCycle) {
        currentCycle.endDate = new Date(event.event_date)
      }
    }

    if (currentCycle) {
      cycles.push(this.completeCycle(currentCycle as CycleData))
    }

    this.cycles = cycles.filter((c) => c.duration > 0 && c.duration < 20)
  }

  private completeCycle(cycle: CycleData): CycleData {
    if (!cycle.endDate) {
      cycle.endDate = new Date(cycle.startDate.getTime() + 5 * 24 * 60 * 60 * 1000)
    }
    cycle.duration = Math.round(
      (cycle.endDate.getTime() - cycle.startDate.getTime()) / (24 * 60 * 60 * 1000),
    )
    cycle.flowDates = cycle.flowDates || []
    return cycle
  }

  private calculateIntervals(): void {
    for (let i = 1; i < this.cycles.length; i++) {
      const interval = Math.round(
        (this.cycles[i]!.startDate.getTime() - this.cycles[i - 1]!.startDate.getTime()) /
          (24 * 60 * 60 * 1000),
      )
      this.cycles[i]!.cycleInterval = interval
    }
  }

  getStats(): CycleStats {
    if (this.cycles.length === 0) {
      return {
        cyclesCount: 0,
        avgCycleInterval: 28,
        avgFlowDuration: 5,
        stdDevInterval: 3,
        minInterval: 21,
        maxInterval: 35,
      }
    }

    const intervals = this.cycles
      .slice(1)
      .map((c) => c.cycleInterval!)
      .filter(Boolean) as number[]
    const flowDurations = this.cycles.map((c) => c.duration)

    if (intervals.length === 0) {
      return {
        cyclesCount: this.cycles.length,
        avgCycleInterval: 28,
        avgFlowDuration: Math.round(
          flowDurations.reduce((a, b) => a + b, 0) / flowDurations.length,
        ),
        stdDevInterval: 3,
        minInterval: 21,
        maxInterval: 35,
      }
    }

    const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length
    const variance =
      intervals.reduce((a, b) => a + Math.pow(b - avgInterval, 2), 0) / intervals.length
    const stdDev = Math.sqrt(variance)

    return {
      cyclesCount: this.cycles.length,
      avgCycleInterval: Math.round(avgInterval),
      avgFlowDuration: Math.round(flowDurations.reduce((a, b) => a + b, 0) / flowDurations.length),
      stdDevInterval: Math.round(stdDev * 10) / 10,
      minInterval: Math.min(...intervals),
      maxInterval: Math.max(...intervals),
    }
  }

  predictNextCycles(count: number = 3): CyclePrediction[] {
    const stats = this.getStats()
    if (stats.cyclesCount === 0) return []

    const lastStartDate = this.cycles[this.cycles.length - 1]!.startDate
    const predictions: CyclePrediction[] = []

    for (let i = 1; i <= count; i++) {
      // ✅ CORRETTO: intervalli tra INIZI consecutivi
      const predictedStart = new Date(
        lastStartDate.getTime() + stats.avgCycleInterval * i * 24 * 60 * 60 * 1000,
      )

      const predictedEnd = new Date(
        predictedStart.getTime() + stats.avgFlowDuration * 24 * 60 * 60 * 1000,
      )

      // Finestra confidenza ±2 std dev
      const windowStart = new Date(
        predictedStart.getTime() - stats.stdDevInterval * 2 * 24 * 60 * 60 * 1000,
      )
      const windowEnd = new Date(
        predictedStart.getTime() + stats.stdDevInterval * 2 * 24 * 60 * 60 * 1000,
      )

      // Ovulazione: 14gg prima ±2gg
      const ovulationStart = new Date(predictedStart.getTime() - 16 * 24 * 60 * 60 * 1000)
      const ovulationEnd = new Date(predictedStart.getTime() - 12 * 24 * 60 * 60 * 1000)

      predictions.push({
        cycleNumber: this.cycles.length + i,
        predictedStart,
        predictedEnd,
        confidenceWindow: { start: windowStart, end: windowEnd },
        ovulationWindow: { start: ovulationStart, end: ovulationEnd },
        probability: Math.min(95, 60 + 15 * Math.min(stats.cyclesCount - 1, 6)),
      })
    }

    return predictions
  }

  getHistoricalCycles(): CycleData[] {
    return this.cycles
  }
}
