import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateAIPatternDto {
  @ApiProperty({ example: 'f1bac17c...', description: 'Унікальна сигнатура AST структури' })
  @IsString()
  @IsNotEmpty()
  signature: string;

  @ApiProperty({ example: 'Ви використовуєте невірний індекс...', description: 'Текст підказки для студента' })
  @IsString()
  @IsNotEmpty()
  hint: string;

  @ApiProperty({ example: 'Bubble Sort Error', description: 'Назва або опис помилки' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ example: 'task-uuid-here', description: 'ID завдання (опціонально)', required: false })
  @IsString()
  taskId?: string;
}
