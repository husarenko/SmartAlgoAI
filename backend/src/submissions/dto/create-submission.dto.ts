import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsUUID } from 'class-validator';

export class CreateSubmissionDto {
  @ApiProperty({ example: 'uuid-студента' })
  @IsUUID()
  studentId: string;

  @ApiProperty({ example: 'uuid-задачі' })
  @IsUUID()
  taskId: string;

  @ApiProperty({ example: 'def bubble_sort(arr):\n  pass', description: 'Код на Python' })
  @IsString()
  @IsNotEmpty()
  code: string;
}
