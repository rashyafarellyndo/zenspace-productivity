import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService, Habit } from '../db/database.service';

@Injectable()
export class HabitsService {
  constructor(private readonly dbService: DatabaseService) {}

  getAll(): Habit[] {
    return this.dbService.getHabits();
  }

  create(name: string): Habit {
    return this.dbService.addHabit(name || 'New Habit');
  }

  toggleComplete(id: string, date: string): Habit {
    const habit = this.dbService.getHabit(id);
    if (!habit) {
      throw new NotFoundException(`Habit with ID "${id}" not found`);
    }

    let history = [...habit.history];
    const index = history.indexOf(date);

    if (index > -1) {
      // Already completed on this day, so remove it (toggle off)
      history.splice(index, 1);
    } else {
      // Add completion date
      history.push(date);
    }

    // Sort history descending (latest first)
    history.sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

    // Calculate streak
    const streak = this.calculateStreak(history);

    const updated = this.dbService.updateHabit(id, { history, streak });
    return updated!;
  }

  delete(id: string): void {
    const deleted = this.dbService.deleteHabit(id);
    if (!deleted) {
      throw new NotFoundException(`Habit with ID "${id}" not found`);
    }
  }

  private calculateStreak(history: string[]): number {
    if (history.length === 0) return 0;

    // Get unique sorted dates in descending order
    const dates = Array.from(new Set(history)).sort(
      (a, b) => new Date(b).getTime() - new Date(a).getTime()
    );

    const todayStr = this.getLocalDateString(new Date());
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = this.getLocalDateString(yesterday);

    // If the latest completion is neither today nor yesterday, streak is broken
    const latestDate = dates[0];
    if (latestDate !== todayStr && latestDate !== yesterdayStr) {
      return 0;
    }

    let streak = 0;
    let currentCheckDate = new Date(latestDate);

    for (let i = 0; i < dates.length; i++) {
      const dateStr = dates[i];
      const checkStr = this.getLocalDateString(currentCheckDate);

      if (dateStr === checkStr) {
        streak++;
        // Decrement by 1 day for next check
        currentCheckDate.setDate(currentCheckDate.getDate() - 1);
      } else {
        // Gap found
        break;
      }
    }

    return streak;
  }

  private getLocalDateString(date: Date): string {
    const offset = date.getTimezoneOffset();
    const localDate = new Date(date.getTime() - offset * 60 * 1000);
    return localDate.toISOString().split('T')[0];
  }
}
