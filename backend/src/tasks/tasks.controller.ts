import { Controller, Get, Post, Patch, Delete, Body, Param } from '@nestjs/common';
import { TasksService } from './tasks.service';

@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Get()
  getAll() {
    return this.tasksService.getAll();
  }

  @Post()
  create(
    @Body('title') title: string,
    @Body('description') description: string,
    @Body('category') category: string,
    @Body('priority') priority: 'low' | 'medium' | 'high',
  ) {
    return this.tasksService.create(title, description, category, priority);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updates: any,
  ) {
    return this.tasksService.update(id, updates);
  }

  @Delete(':id')
  delete(@Param('id') id: string) {
    this.tasksService.delete(id);
    return { success: true };
  }
}
