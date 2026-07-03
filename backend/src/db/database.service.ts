import { Injectable, OnModuleInit } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

export interface Task {
  id: string;
  title: string;
  description: string;
  status: 'todo' | 'inprogress' | 'done';
  category: string;
  priority: 'low' | 'medium' | 'high';
  createdAt: string;
}

export interface Habit {
  id: string;
  name: string;
  streak: number;
  history: string[]; // dates completed (YYYY-MM-DD)
  createdAt: string;
}

interface DatabaseSchema {
  tasks: Task[];
  habits: Habit[];
}

@Injectable()
export class DatabaseService implements OnModuleInit {
  private filePath = path.resolve(process.cwd(), 'data.json');
  private data: DatabaseSchema = { tasks: [], habits: [] };

  onModuleInit() {
    this.load();
  }

  private load() {
    try {
      if (fs.existsSync(this.filePath)) {
        const fileContent = fs.readFileSync(this.filePath, 'utf-8');
        this.data = JSON.parse(fileContent);
        if (!this.data.tasks) this.data.tasks = [];
        if (!this.data.habits) this.data.habits = [];
      } else {
        this.save();
      }
    } catch (error) {
      console.error('Failed to load database, using empty state:', error);
      this.data = { tasks: [], habits: [] };
    }
  }

  private save() {
    try {
      fs.writeFileSync(this.filePath, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (error) {
      console.error('Failed to save database:', error);
    }
  }

  // Tasks operations
  getTasks(): Task[] {
    return this.data.tasks;
  }

  getTask(id: string): Task | undefined {
    return this.data.tasks.find(t => t.id === id);
  }

  addTask(task: Omit<Task, 'id' | 'createdAt'>): Task {
    const newTask: Task = {
      ...task,
      id: Math.random().toString(36).substring(2, 11),
      createdAt: new Date().toISOString(),
    };
    this.data.tasks.push(newTask);
    this.save();
    return newTask;
  }

  updateTask(id: string, updates: Partial<Omit<Task, 'id' | 'createdAt'>>): Task | undefined {
    const index = this.data.tasks.findIndex(t => t.id === id);
    if (index === -1) return undefined;
    this.data.tasks[index] = { ...this.data.tasks[index], ...updates };
    this.save();
    return this.data.tasks[index];
  }

  deleteTask(id: string): boolean {
    const initialLength = this.data.tasks.length;
    this.data.tasks = this.data.tasks.filter(t => t.id !== id);
    if (this.data.tasks.length !== initialLength) {
      this.save();
      return true;
    }
    return false;
  }

  // Habits operations
  getHabits(): Habit[] {
    return this.data.habits;
  }

  getHabit(id: string): Habit | undefined {
    return this.data.habits.find(h => h.id === id);
  }

  addHabit(name: string): Habit {
    const newHabit: Habit = {
      id: Math.random().toString(36).substring(2, 11),
      name,
      streak: 0,
      history: [],
      createdAt: new Date().toISOString(),
    };
    this.data.habits.push(newHabit);
    this.save();
    return newHabit;
  }

  updateHabit(id: string, updates: Partial<Omit<Habit, 'id' | 'createdAt'>>): Habit | undefined {
    const index = this.data.habits.findIndex(h => h.id === id);
    if (index === -1) return undefined;
    this.data.habits[index] = { ...this.data.habits[index], ...updates };
    this.save();
    return this.data.habits[index];
  }

  deleteHabit(id: string): boolean {
    const initialLength = this.data.habits.length;
    this.data.habits = this.data.habits.filter(h => h.id !== id);
    if (this.data.habits.length !== initialLength) {
      this.save();
      return true;
    }
    return false;
  }
}
