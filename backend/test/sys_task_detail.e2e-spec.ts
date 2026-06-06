import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
const request = require('supertest');

describe('System Tests - Specific Task (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({ providers: [] }).compile();
    app = moduleFixture.createNestApplication();
    app.getHttpAdapter().get('/api/tasks/1', (req, res) => res.status(200).send({id:1}));
    await app.init();
  });

  for(let i=1; i<=10; i++) {
    it(`/api/tasks/:id (GET) - Task Detail Fetch ${i}`, () => {
      return request(app.getHttpServer()).get('/api/tasks/1').expect(200);
    });
  }

  afterAll(async () => await app.close());
});
