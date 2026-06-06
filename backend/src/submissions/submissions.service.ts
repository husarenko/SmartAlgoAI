import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSubmissionDto } from './dto/create-submission.dto';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { AiPatternsService } from '../ai-patterns/ai-patterns.service';

@Injectable()
export class SubmissionsService {
  constructor(
    private prisma: PrismaService,
    private httpService: HttpService,
    private aiPatternsService: AiPatternsService
  ) {}

  async create(createSubmissionDto: CreateSubmissionDto) {
    const task = await this.prisma.task.findUnique({
      where: { id: createSubmissionDto.taskId },
      include: { testCases: true }
    });

    let astSignature: string | null = null;
    let astTree: any = null;

    try {
      const response = await firstValueFrom(
        this.httpService.post('http://localhost:8000/analyze', {
          code: createSubmissionDto.code,
          test_cases: task ? task.testCases : []
        })
      );
      
      if (response.data && response.data.signature) {
        astSignature = response.data.signature;
        astTree = response.data;
      }
    } catch (error) {
      console.error(error.message);
    }

    let status: any = 'SUCCESS';
    let isCorrect = false;

    if (!astSignature) {
      status = 'COMPILE_ERROR';
    } else if (astTree?.execution && astTree.execution.success === false) {
      status = 'RUNTIME_ERROR';
    } else if (task && task.testCases && task.testCases.length > 0) {
      if (astTree?.execution?.all_passed === true) {
        isCorrect = true;
        status = 'SUCCESS';
      } else {
        status = 'WRONG_ANSWER';
      }
    }

    const submission = await this.prisma.submission.create({
      data: {
        studentId: createSubmissionDto.studentId,
        taskId: createSubmissionDto.taskId,
        code: createSubmissionDto.code,
        language: 'python',
        status: status,
        astTree: astTree,
      },
    });

    if (isCorrect && task) {
      const alreadySolved = await this.prisma.submission.findFirst({
        where: {
          studentId: createSubmissionDto.studentId,
          taskId: createSubmissionDto.taskId,
          status: 'SUCCESS',
          id: { not: submission.id }
        }
      });

      if (!alreadySolved) {
        const xpAmount = task.xp;
        
        const updatedUser = await this.prisma.user.findUnique({ where: { id: createSubmissionDto.studentId } });
        const newXp = (updatedUser?.xp || 0) + xpAmount;
        const newLevel = Math.floor(newXp / 1000) + 1;

        await this.prisma.user.update({
          where: { id: createSubmissionDto.studentId },
          data: { 
            xp: newXp,
            level: newLevel
          }
        });
      }
    }


    let smartHint: any = null;
    if (astSignature) {
      const pattern = await this.aiPatternsService.findBySignature(astSignature, submission.taskId);
      if (pattern) {
        smartHint = pattern.hintTemplate;
        await this.prisma.smartHintLog.create({
          data: {
            submissionId: submission.id,
            aiPatternId: pattern.id,
          }
        });
      }
    }

    return {
      ...submission,
      smartHint: smartHint,
      execution: astTree?.execution || null
    };
  }

  async findOne(id: string) {
    const submission = await this.prisma.submission.findUnique({
      where: { id },
      include: { smartHintLogs: true }
    });
    if (!submission) throw new NotFoundException('Відправку не знайдено');
    return submission;
  }

  async getHint(dto: CreateSubmissionDto) {
    let astSignature: string | null = null;
    try {
      const response = await firstValueFrom(
        this.httpService.post('http://localhost:8000/analyze', { code: dto.code })
      );
      astSignature = response.data?.signature;
    } catch (error) {
      console.error(error.message);
    }

    if (!astSignature) return { hint: "Не вдалося проаналізувати код. Перевірте синтаксис." };

    const pattern = await this.aiPatternsService.findBySignature(astSignature, dto.taskId);

    if (pattern) {
      return { 
        hint: pattern.hintTemplate,
        category: pattern.problemCategory,
        confidence: 'HIGH' 
      };
    }

    return { 
      hint: "Для цієї структури коду ще немає готової підказки. Але система зафіксувала вашу проблему, і викладач скоро її опрацює!",
      confidence: 'NONE'
    };
  }
}
