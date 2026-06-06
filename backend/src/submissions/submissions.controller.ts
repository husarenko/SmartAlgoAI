import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { SubmissionsService } from './submissions.service';
import { CreateSubmissionDto } from './dto/create-submission.dto';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('Submissions')
@Controller('submissions')
export class SubmissionsController {
  constructor(private readonly submissionsService: SubmissionsService) {}

  @Post()
  @ApiOperation({ summary: 'Відправити код на перевірку' })
  create(@Body() createSubmissionDto: CreateSubmissionDto) {
    return this.submissionsService.create(createSubmissionDto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Отримати статус відправки та підказки' })
  findOne(@Param('id') id: string) {
    return this.submissionsService.findOne(id);
  }

  @Post('hint')
  @ApiOperation({ summary: 'Отримати розумну підказку без фіксації відправки' })
  getHint(@Body() createSubmissionDto: CreateSubmissionDto) {
    return this.submissionsService.getHint(createSubmissionDto);
  }
}
