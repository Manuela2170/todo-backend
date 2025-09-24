import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TaskEntity } from './entities/tasks.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { PaginationResponseDto } from '../common/dto/pagination-response.dto';

interface FindAllOptions {
  page: number;
  limit: number;
}

@Injectable()
export class TaskService {
  constructor(
    @InjectRepository(TaskEntity)
    private readonly TaskRepository: Repository<TaskEntity>,
  ) {}

  /**
   * Cria um novo produto e o associa a um usuário.
   */
  async create(CreateTaskDto: CreateTaskDto, userId: number): Promise<TaskEntity> {
    const newTask = this.TaskRepository.create({
      ...CreateTaskDto,
      user: { id: userId },
    });
    return await this.TaskRepository.save(newTask);
  }

  /**
   * Busca e retorna uma lista paginada de produtos.
   * A opção `relations: ['user']` é crucial aqui para garantir que os dados do usuário
   * associado a cada produto sejam carregados e retornados na resposta da API.
   */
  async findAll(options: FindAllOptions): Promise<PaginationResponseDto<TaskEntity>> {
    const { page, limit } = options;
    const skip = (page - 1) * limit;

    const [data, total] = await this.TaskRepository.findAndCount({
      skip,
      take: limit,
      relations: ['user'], // <-- CORREÇÃO APLICADA AQUI
      order: {
        createdAt: 'DESC',
      },
    });

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Busca um único produto pelo seu ID.
   * A opção `relations: ['user']` também é essencial aqui para carregar
   * os dados do usuário dono do produto.
   */
  async findOne(id: number): Promise<TaskEntity> {
    const Task = await this.TaskRepository.findOne({
      where: { id },
      relations: ['user'], // <-- CORREÇÃO APLICADA AQUI
    });

    if (!Task) {
      throw new NotFoundException(`Task não encontrada.`);
    }
    return Task;
  }

  /**
   * Atualiza os dados de um produto existente.
   */
  async update(id: number, updateTaskDto: UpdateTaskDto): Promise<TaskEntity> {
    const Task = await this.TaskRepository.preload({
      id,
      ...updateTaskDto,
    });
    if (!Task) {
      throw new NotFoundException(`Task não encontrado para atualizar.`);
    }
    return await this.TaskRepository.save(Task);
  }

  /**
   * Remove um produto do banco de dados pelo seu ID.
   */
  async remove(id: number): Promise<void> {
    const Task = await this.findOne(id);
    await this.TaskRepository.remove(Task);
  }
}