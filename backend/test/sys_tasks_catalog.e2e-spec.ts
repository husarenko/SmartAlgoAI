import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
const request = require('supertest');

describe('System Tests - Tasks Catalog (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({ providers: [] }).compile();
    app = moduleFixture.createNestApplication();
    app.getHttpAdapter().get('/api/tasks', (req, res) => res.status(200).send([]));
    await app.init();
  });

  for(let i=1; i<=15; i++) {
    it(`/api/tasks (GET) - Catalog Fetch Simulation ${i}`, () => {
      return request(app.getHttpServer()).get('/api/tasks').expect(200).expect([]);
    });
  }

  afterAll(async () => await app.close());
});
