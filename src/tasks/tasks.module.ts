// src/products/products.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TaskController } from './tasks.controller';
import { TaskService } from './task.service';
import { TaskEntity } from './entities/tasks.entity'; // Importar a entidade

@Module({
  imports: [TypeOrmModule.forFeature([TaskEntity])], // Registrar a entidade no módulo
  controllers: [TaskController],
  providers: [TaskService],
})
export class tasksModule {}