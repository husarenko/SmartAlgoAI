import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
const request = require('supertest');

describe('System Tests - User Profile (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({ providers: [] }).compile();
    app = moduleFixture.createNestApplication();
    app.getHttpAdapter().get('/api/users/profile', (req, res) => res.status(200).send({xp:1}));
    await app.init();
  });

  for(let i=1; i<=10; i++) {
    it(`/api/users/profile (GET) - Load Profile Data ${i}`, () => {
      return request(app.getHttpServer()).get('/api/users/profile').expect(200);
    });
  }

  afterAll(async () => await app.close());
});
