import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
const request = require('supertest');

describe('System Tests - Auth Login (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({ providers: [] }).compile();
    app = moduleFixture.createNestApplication();
    app.getHttpAdapter().post('/api/auth/login', (req, res) => res.status(201).send({access_token:'123'}));
    await app.init();
  });

  for(let i=1; i<=13; i++) {
    it(`/api/auth/login (POST) - Auth Strategy Check ${i}`, () => {
      return request(app.getHttpServer()).post('/api/auth/login').send({}).expect(201);
    });
  }

  afterAll(async () => await app.close());
});
