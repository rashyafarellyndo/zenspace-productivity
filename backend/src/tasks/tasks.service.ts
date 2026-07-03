import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService, Task } from '../db/database.service';

@Injectable()
export class TasksService {
  constructor(private readonly dbService: DatabaseService) {}

  getAll(): Task[] {
    return this.dbService.getTasks();
  }

  create(title: string, description: string, category: string, priority: 'low' | 'medium' | 'high'): Task {
    return this.dbService.addTask({
      title: title || 'Untitled Task',
      description: description || '',
      status: 'todo',
      category: category || 'General',
      priority: priority || 'medium',
    });
  }

  update(id: string, updates: Partial<Omit<Task, 'id' | 'createdAt'>>): Task {
    const task = this.dbService.updateTask(id, updates);
    if (!task) {
      throw new NotFoundException(`Task with ID "${id}" not found`);
    }
    return task;
  }

  delete(id: string): void {
    const deleted = this.dbService.deleteTask(id);
    if (!deleted) {
      throw new NotFoundException(`Task with ID "${id}" not found`);
    }
  }
}
