import { Controller, Get, Post, Body, Delete, Param, Put } from '@nestjs/common';
import { AiPatternsService } from './ai-patterns.service';
import { CreateAIPatternDto } from './dto/create-ai-pattern.dto';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('AI Patterns (Teacher)')
@Controller('ai-patterns')
export class AiPatternsController {
  constructor(private readonly aiPatternsService: AiPatternsService) {}

  @Post()
  @ApiOperation({ summary: 'Створити або оновити підказку для сигнатури' })
  create(@Body() createDto: CreateAIPatternDto) {
    return this.aiPatternsService.create(createDto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Оновити підказку за ID' })
  update(@Param('id') id: string, @Body() updateDto: CreateAIPatternDto) {
    return this.aiPatternsService.update(id, updateDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Видалити підказку за ID' })
  remove(@Param('id') id: string) {
    return this.aiPatternsService.remove(id);
  }

  @Get()
  @ApiOperation({ summary: 'Отримати список всіх патернів' })
  findAll() {
    return this.aiPatternsService.findAll();
  }

  @Get('clusters')
  @ApiOperation({ summary: 'Отримати кластери найчастіших структур коду' })
  getClusters() {
    return this.aiPatternsService.getClusters();
  }
}
