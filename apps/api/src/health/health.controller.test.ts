import { describe, expect, it } from 'vitest';
import { HealthController } from './health.controller';

describe('HealthController', () => {
  it('reports ok with service metadata and no internal details', () => {
    const response = new HealthController().check();
    expect(response.status).toBe('ok');
    expect(response.service).toBe('api');
    expect(Object.keys(response).sort()).toEqual(['service', 'status', 'timestamp', 'version']);
    expect(Number.isNaN(Date.parse(response.timestamp))).toBe(false);
  });

  it('returns a fresh timestamp per call', async () => {
    const controller = new HealthController();
    const first = controller.check().timestamp;
    await new Promise((resolve) => setTimeout(resolve, 5));
    expect(controller.check().timestamp).not.toBe(first);
  });
});
