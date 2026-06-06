import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsString, IsUUID } from 'class-validator';

enum Difficulty {
  EASY = 'EASY',
  MEDIUM = 'MEDIUM',
  HARD = 'HARD'
}

export class CreateTaskDto {
  @ApiProperty({ example: 'Bubble Sort', description: 'Назва задачі' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'Реалізуйте сортування бульбашкою...', description: 'Умова задачі' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ enum: Difficulty, example: Difficulty.EASY })
  @IsEnum(Difficulty)
  difficulty: Difficulty;

  @ApiProperty({ example: 'uuid-викладача' })
  @IsUUID()
  authorId: string;

  @ApiProperty({ example: 'Hello world', description: 'Очікуваний результат виконання' })
  @IsString()
  @IsNotEmpty()
  expectedOutput: string;
}
