import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from './db/database.module';
import { TasksModule } from './tasks/tasks.module';
import { HabitsModule } from './habits/habits.module';

@Module({
  imports: [DatabaseModule, TasksModule, HabitsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
