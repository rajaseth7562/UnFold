import { HealthController } from './health.controller';

describe('HealthController', () => {
  it('returns an ok status', () =>
    expect(new HealthController().check()).toEqual({ data: { status: 'ok', service: 'api' } }));
});
