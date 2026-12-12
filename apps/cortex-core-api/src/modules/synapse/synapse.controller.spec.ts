import { HttpException } from '@nestjs/common';
import { SynapseController } from './synapse.controller';
import type { SynapseService } from './synapse.service';

function make() {
  const service = {
    generateScenario: jest.fn().mockResolvedValue({ ok: true }),
    generateStoryArc: jest.fn().mockResolvedValue({ ok: true }),
  };
  const controller = new SynapseController(
    service as unknown as SynapseService,
  );
  return { controller, service };
}

describe('SynapseController AI cap', () => {
  it('refuses scenario calls past the per-minute cap', async () => {
    const { controller } = make();
    for (let i = 0; i < 30; i++)
      await controller.generateScenario({ sessionId: 's', stage: 1 });
    await expect(
      controller.generateScenario({ sessionId: 's', stage: 1 }),
    ).rejects.toBeInstanceOf(HttpException);
  });

  it('does not count authored (non-AI) story arcs', async () => {
    const { controller, service } = make();
    for (let i = 0; i < 40; i++) await controller.generateStoryArc({});
    expect(service.generateStoryArc).toHaveBeenCalledTimes(40);
  });

  it('counts AI story arcs against the same cap', async () => {
    const { controller } = make();
    for (let i = 0; i < 30; i++)
      await controller.generateStoryArc({ mode: 'ai' });
    await expect(
      controller.generateStoryArc({ mode: 'ai' }),
    ).rejects.toBeInstanceOf(HttpException);
  });
});
