import { Controller, Get, Post, Delete, Body, Param } from '@nestjs/common';
import { HabitsService } from './habits.service';

@Controller('habits')
export class HabitsController {
  constructor(private readonly habitsService: HabitsService) {}

  @Get()
  getAll() {
    return this.habitsService.getAll();
  }

  @Post()
  create(@Body('name') name: string) {
    return this.habitsService.create(name);
  }

  @Post(':id/toggle')
  toggleComplete(
    @Param('id') id: string,
    @Body('date') date?: string,
  ) {
    const todayStr = date || new Date().toISOString().split('T')[0];
    return this.habitsService.toggleComplete(id, todayStr);
  }

  @Delete(':id')
  delete(@Param('id') id: string) {
    this.habitsService.delete(id);
    return { success: true };
  }
}
