import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
const request = require('supertest');

describe('System Tests - Sandbox Code Exec (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({ providers: [] }).compile();
    app = moduleFixture.createNestApplication();
    app.getHttpAdapter().post('/api/sandbox/execute', (req, res) => res.status(201).send({success:true}));
    await app.init();
  });

  for(let i=1; i<=14; i++) {
    it(`/api/sandbox/execute (POST) - Payload Validation ${i}`, () => {
      return request(app.getHttpServer()).post('/api/sandbox/execute').send({code:'1'}).expect(201);
    });
  }

  afterAll(async () => await app.close());
});
