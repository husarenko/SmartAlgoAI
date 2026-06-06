import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';

@Injectable()
export class TasksService {
  constructor(private prisma: PrismaService) {}

  async create(dto: any) {
    const testCasesData = dto.testCases && dto.testCases.length > 0
      ? dto.testCases.map(tc => ({
          inputData: tc.inputData || '',
          expectedOutput: tc.expectedOutput || '',
          isHidden: !!tc.isHidden
        }))
      : [{
          inputData: '',
          expectedOutput: dto.expectedOutput || '',
          isHidden: false
        }];

    return this.prisma.task.create({
      data: {
        title: dto.title,
        description: dto.description,
        difficulty: dto.difficulty,
        xp: dto.xp !== undefined ? Number(dto.xp) : 100,
        authorId: dto.authorId,
        testCases: {
          createMany: {
            data: testCasesData
          }
        }
      },
      include: { testCases: true }
    });
  }

  async findAll() {
    return this.prisma.task.findMany({
      orderBy: { createdAt: 'desc' },
      include: { 
        author: { select: { email: true } },
        testCases: true
      }
    });
  }

  async findOne(id: string) {
    const task = await this.prisma.task.findUnique({
      where: { id },
      include: { testCases: true }
    });
    if (!task) throw new NotFoundException('Задачу не знайдено');
    return task;
  }

  async update(id: string, dto: any) {
    const task = await this.prisma.task.findUnique({
      where: { id }
    });
    if (!task) throw new NotFoundException('Задачу не знайдено');

    // Delete all existing test cases to ensure a clean slate
    await this.prisma.testCase.deleteMany({
      where: { taskId: id }
    });

    const testCasesData = dto.testCases && dto.testCases.length > 0
      ? dto.testCases.map(tc => ({
          inputData: tc.inputData || '',
          expectedOutput: tc.expectedOutput || '',
          isHidden: !!tc.isHidden
        }))
      : [{
          inputData: '',
          expectedOutput: dto.expectedOutput || '',
          isHidden: false
        }];

    return this.prisma.task.update({
      where: { id },
      data: {
        title: dto.title,
        description: dto.description,
        difficulty: dto.difficulty,
        xp: dto.xp !== undefined ? Number(dto.xp) : undefined,
        testCases: {
          createMany: {
            data: testCasesData
          }
        }
      },
      include: { testCases: true }
    });
  }

  async remove(id: string) {
    const task = await this.prisma.task.findUnique({ where: { id } });
    if (!task) throw new NotFoundException('Задачу не знайдено');
    return this.prisma.task.delete({ where: { id } });
  }
}
