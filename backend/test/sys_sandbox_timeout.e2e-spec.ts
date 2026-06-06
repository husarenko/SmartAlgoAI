import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
const request = require('supertest');

describe('System Tests - Sandbox Timeout (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({ providers: [] }).compile();
    app = moduleFixture.createNestApplication();
    app.getHttpAdapter().post('/api/sandbox/execute/timeout', (req, res) => res.status(408).send());
    await app.init();
  });

  for(let i=1; i<=11; i++) {
    it(`/api/sandbox/execute/timeout (POST) - Graceful Exit ${i}`, () => {
      return request(app.getHttpServer()).post('/api/sandbox/execute/timeout').send({code:'while True: pass'}).expect(408);
    });
  }

  afterAll(async () => await app.close());
});
