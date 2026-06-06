import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Явно завантажуємо .env з кореня бекенду
dotenv.config({ path: path.join(__dirname, '../../.env') });

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);

  constructor() {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error('DATABASE_URL is not defined in environment variables');
    }

    const pool = new Pool({ connectionString });
    const adapter = new PrismaPg(pool);
    
    super({ adapter });
    this.logger.log('PrismaService initialized with pg adapter');
  }

  async onModuleInit() {
    try {
      await this.$connect();
      this.logger.log('✅ Connected to the database successfully');
    } catch (error) {
      this.logger.error('❌ Failed to connect to the database', error.message);
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
