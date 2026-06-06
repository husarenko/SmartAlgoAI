import { Module } from '@nestjs/common';
import { AiPatternsService } from './ai-patterns.service';
import { AiPatternsController } from './ai-patterns.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [AiPatternsController],
  providers: [AiPatternsService],
  exports: [AiPatternsService],
})
export class AiPatternsModule {}
