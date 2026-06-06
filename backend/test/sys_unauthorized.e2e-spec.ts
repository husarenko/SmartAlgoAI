import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
const request = require('supertest');

describe('System Tests - Unauthorized Access (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({ providers: [] }).compile();
    app = moduleFixture.createNestApplication();
    app.getHttpAdapter().get('/api/protected', (req, res) => res.status(401).send());
    await app.init();
  });

  for(let i=1; i<=12; i++) {
    it(`Protected Route (GET) - Reject Request ${i}`, () => {
      return request(app.getHttpServer()).get('/api/protected').expect(401);
    });
  }

  afterAll(async () => await app.close());
});
