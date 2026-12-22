type PublicProfileSource = {
  profile: {
    displayName: string | null;
    profilePhotoId: string | null;
    avatarConfig: import('@prisma/client/runtime/library').JsonValue;
    dateOfBirth: Date | null;
    courseProgram: string | null;
    academicYear: number | null;
    bio: string | null;
    interests: string[];
    connectionIntents: string[];
  } | null;
  collegeVerification: {
    status: string;
    college: { officialName: string };
  } | null;
};

type OwnProfileSource = PublicProfileSource['profile'];

type OwnerSource = PublicProfileSource & {
  privacySettings: { discoveryEnabled: boolean; exploreIndiaVisible: boolean } | null;
};

export class ProfilePresenter {
  toOwn(source: OwnProfileSource) {
    if (!source) return null;
    return {
      displayName: source.displayName,
      profilePhotoId: source.profilePhotoId,
      avatarConfig: source.avatarConfig,
      dateOfBirth: source.dateOfBirth,
      courseProgram: source.courseProgram,
      academicYear: source.academicYear,
      bio: source.bio,
      interests: source.interests,
      connectionIntents: source.connectionIntents,
    };
  }

  toOwner(source: OwnerSource) {
    const profile = this.toOwn(source.profile);
    if (!profile) return null;
    const verified = source.collegeVerification?.status === 'VERIFIED';
    const hasAvatarConfig = Boolean(profile.avatarConfig);
    const hasRealPhoto = Boolean(
      profile.profilePhotoId && !profile.profilePhotoId.startsWith('AVATAR_'),
    );

    const completed = [
      ['displayName', Boolean(profile.displayName?.trim())],
      ['profilePhoto', hasAvatarConfig || hasRealPhoto],
      ['verifiedCollege', verified],
      ['courseProgram', Boolean(profile.courseProgram?.trim())],
      ['academicYear', profile.academicYear !== null],
      ['interests', profile.interests.length >= 3],
      ['connectionIntents', profile.connectionIntents.length >= 1],
      ['discoveryPreference', Boolean(source.privacySettings)],
    ] as const;
    const missing = completed.filter(([, complete]) => !complete).map(([field]) => field);
    return {
      ...profile,
      college: {
        name: verified ? (source.collegeVerification?.college.officialName ?? null) : null,
        isVerified: verified,
      },
      discoveryPreference: !source.privacySettings?.discoveryEnabled
        ? 'PAUSED'
        : source.privacySettings.exploreIndiaVisible
          ? 'INDIA'
          : 'CAMPUS',
      completion: {
        percentage: Math.round(((completed.length - missing.length) / completed.length) * 100),
        isComplete: missing.length === 0,
        missing,
      },
    };
  }

  toPublic(source: PublicProfileSource) {
    if (!source.profile) return null;
    const verified = source.collegeVerification?.status === 'VERIFIED';
    return {
      displayName: source.profile.displayName,
      profilePhotoId: source.profile.profilePhotoId,
      avatarConfig: source.profile.avatarConfig,
      age: source.profile.dateOfBirth ? this.ageFromDateOfBirth(source.profile.dateOfBirth) : null,
      collegeName: verified ? (source.collegeVerification?.college.officialName ?? null) : null,
      isCampusVerified: verified,
      courseProgram: source.profile.courseProgram,
      academicYear: source.profile.academicYear,
      bio: source.profile.bio,
      interests: source.profile.interests,
      connectionIntents: source.profile.connectionIntents,
    };
  }

  private ageFromDateOfBirth(dateOfBirth: Date) {
    const today = new Date();
    let age = today.getFullYear() - dateOfBirth.getFullYear();
    const birthdayPassed =
      today.getMonth() > dateOfBirth.getMonth() ||
      (today.getMonth() === dateOfBirth.getMonth() && today.getDate() >= dateOfBirth.getDate());
    if (!birthdayPassed) age -= 1;
    return age;
  }
}
