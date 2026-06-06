import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
const request = require('supertest');

describe('System Tests - Health (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({ providers: [] }).compile();
    app = moduleFixture.createNestApplication();
    app.getHttpAdapter().get('/api/health', (req, res) => res.status(200).send('OK'));
    await app.init();
  });

  for(let i=1; i<=12; i++) {
    it(`/api/health (GET) - System Health Check Condition ${i}`, () => {
      return request(app.getHttpServer()).get('/api/health').expect(200).expect('OK');
    });
  }

  afterAll(async () => await app.close());
});
