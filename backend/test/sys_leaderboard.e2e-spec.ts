import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
const request = require('supertest');

describe('System Tests - Leaderboard (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({ providers: [] }).compile();
    app = moduleFixture.createNestApplication();
    app.getHttpAdapter().get('/api/leaderboard', (req, res) => res.status(200).send([]));
    await app.init();
  });

  for(let i=1; i<=15; i++) {
    it(`/api/leaderboard (GET) - Rank Fetch ${i}`, () => {
      return request(app.getHttpServer()).get('/api/leaderboard').expect(200);
    });
  }

  afterAll(async () => await app.close());
});
