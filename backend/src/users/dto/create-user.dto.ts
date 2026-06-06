import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

export class CreateUserDto {
  @ApiProperty({ example: 'student@example.com', description: 'Електронна пошта користувача' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'password123', description: 'Пароль (мінімум 6 символів)' })
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  password: string;
}
