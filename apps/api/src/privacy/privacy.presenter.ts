import { DiscoveryPreference } from './dto/update-privacy-settings.dto';

type PrivacySource = {
  discoveryEnabled: boolean;
  myCampusVisible: boolean;
  exploreIndiaVisible: boolean;
  preferences?: any;
};

export class PrivacyPresenter {
  toOwn(source: PrivacySource) {
    return {
      discoveryPreference: this.preferenceFrom(source),
      discoveryEnabled: source.discoveryEnabled,
      myCampusVisible: source.myCampusVisible,
      exploreIndiaVisible: source.exploreIndiaVisible,
      preferences: source.preferences,
    };
  }

  preferenceFrom(source: PrivacySource): DiscoveryPreference {
    if (!source.discoveryEnabled) return 'PAUSED';
    return source.exploreIndiaVisible ? 'INDIA' : 'CAMPUS';
  }
}
