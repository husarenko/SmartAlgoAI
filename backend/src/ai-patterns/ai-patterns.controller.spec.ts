import { Test, TestingModule } from '@nestjs/testing';
import { AiPatternsController } from './ai-patterns.controller';
import { AiPatternsService } from './ai-patterns.service';

describe('AiPatternsController', () => {
  let controller: AiPatternsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AiPatternsController],
      providers: [
        {
          provide: AiPatternsService,
          useValue: {
            findAll: jest.fn().mockResolvedValue([]),
            findOne: jest.fn().mockResolvedValue(null),
          },
        },
      ],
    }).compile();

    controller = module.get<AiPatternsController>(AiPatternsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
