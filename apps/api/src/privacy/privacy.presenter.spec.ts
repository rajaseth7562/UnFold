import { PrivacyPresenter } from './privacy.presenter';

describe('PrivacyPresenter', () => {
  const presenter = new PrivacyPresenter();

  it.each([
    [{ discoveryEnabled: true, myCampusVisible: true, exploreIndiaVisible: false }, 'CAMPUS'],
    [{ discoveryEnabled: true, myCampusVisible: true, exploreIndiaVisible: true }, 'INDIA'],
    [{ discoveryEnabled: false, myCampusVisible: true, exploreIndiaVisible: false }, 'PAUSED'],
  ] as const)('maps persisted privacy settings to %s', (settings, preference) => {
    expect(presenter.toOwn(settings).discoveryPreference).toBe(preference);
  });
});
