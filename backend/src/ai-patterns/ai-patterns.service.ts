import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAIPatternDto } from './dto/create-ai-pattern.dto';

@Injectable()
export class AiPatternsService {
  constructor(private prisma: PrismaService) {}

  async create(createDto: CreateAIPatternDto) {
    const existing = await this.prisma.aIPattern.findFirst({
      where: {
        astSignature: {
          path: ['signature'],
          equals: createDto.signature,
        },
        taskId: createDto.taskId || null,
      },
    });

    if (existing) {
      return this.prisma.aIPattern.update({
        where: { id: existing.id },
        data: {
          hintTemplate: createDto.hint,
          problemCategory: createDto.description,
        },
      });
    }

    return this.prisma.aIPattern.create({
      data: {
        astSignature: { signature: createDto.signature },
        hintTemplate: createDto.hint,
        problemCategory: createDto.description,
        taskId: createDto.taskId || null,
      },
    });
  }

  async update(id: string, updateDto: CreateAIPatternDto) {
    return this.prisma.aIPattern.update({
      where: { id },
      data: {
        astSignature: { signature: updateDto.signature },
        hintTemplate: updateDto.hint,
        problemCategory: updateDto.description,
        taskId: updateDto.taskId || null,
      },
    });
  }

  async findAll() {
    return this.prisma.aIPattern.findMany({
      include: { task: true },
      orderBy: { id: 'desc' },
    });
  }

  async findBySignature(signature: string, taskId?: string) {
    if (taskId) {
      const taskPattern = await this.prisma.aIPattern.findFirst({
        where: {
          astSignature: {
            path: ['signature'],
            equals: signature,
          },
          taskId: taskId,
        },
      });
      if (taskPattern) return taskPattern;
    }

    return this.prisma.aIPattern.findFirst({
      where: {
        astSignature: {
          path: ['signature'],
          equals: signature,
        },
        OR: [
          { taskId: null }
        ]
      },
    });
  }

  async remove(id: string) {
    await this.prisma.smartHintLog.deleteMany({
      where: { aiPatternId: id },
    });

    return this.prisma.aIPattern.delete({
      where: { id },
    });
  }

  async getClusters() {
    const submissions = await this.prisma.submission.findMany({
      where: {
        astTree: { not: null } as any
      },
      select: {
        code: true,
        astTree: true,
        createdAt: true,
        taskId: true,
        task: {
          select: {
            title: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 20
    });

    const clusters = await Promise.all(submissions.map(async (s) => {
      const signature = (s.astTree as any)?.signature || 'Unknown';
      const count = await this.prisma.submission.count({
        where: { 
          astTree: { equals: s.astTree as any },
          taskId: s.taskId
        }
      });
      return {
        codeSample: s.code,
        signature: signature,
        count: count,
        taskId: s.taskId,
        taskTitle: s.task?.title || 'Unknown Task'
      };
    }));

    const uniqueClusters: any[] = [];
    const seenKeys = new Set<string>();
    for (const c of clusters) {
      const key = `${c.signature}-${c.taskId}`;
      if (!seenKeys.has(key)) {
        seenKeys.add(key);
        uniqueClusters.push(c);
      }
    }

    return uniqueClusters.sort((a, b) => b.count - a.count);
  }
}
