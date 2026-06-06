import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async create(createUserDto: CreateUserDto) {
    const existing = await this.prisma.user.findUnique({
      where: { email: createUserDto.email }
    });
    
    if (existing) {
      throw new ConflictException('Користувач з таким email вже існує');
    }

    return this.prisma.user.create({
      data: {
        email: createUserDto.email,
        passwordHash: createUserDto.password, // У реальному проєкті тут має бути bcrypt.hash
      },
    });
  }

  async findAll() {
    return this.prisma.user.findMany({
      select: { id: true, email: true, role: true, xp: true, level: true, avatar: true },
      orderBy: { xp: 'desc' }
    });
  }

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: {
        submissions: {
          orderBy: { createdAt: 'desc' },
          take: 10,
          include: {
            task: {
              select: { title: true }
            }
          }
        }
      }
    });
    if (!user) throw new NotFoundException('Користувача не знайдено');
    return user;
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('Користувача не знайдено');

    const updateData: any = {};

    if (updateUserDto.email) {
      const existing = await this.prisma.user.findUnique({
        where: { email: updateUserDto.email }
      });
      if (existing && existing.id !== id) {
        throw new ConflictException('Користувач з таким email вже існує');
      }
      updateData.email = updateUserDto.email;
    }

    if (updateUserDto.password) {
      updateData.passwordHash = await bcrypt.hash(updateUserDto.password, 10);
    }

    if (updateUserDto.avatar) {
      updateData.avatar = updateUserDto.avatar;
    }

    const updated = await this.prisma.user.update({
      where: { id },
      data: updateData,
    });

    return {
      id: updated.id,
      email: updated.email,
      role: updated.role,
      xp: updated.xp,
      level: updated.level,
      avatar: updated.avatar,
    };
  }
}
