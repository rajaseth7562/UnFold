type PublicProfileSource = {
  profile: {
    displayName: string | null;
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

export class ProfilePresenter {
  toOwn(source: OwnProfileSource) {
    if (!source) return null;
    return {
      displayName: source.displayName,
      dateOfBirth: source.dateOfBirth,
      courseProgram: source.courseProgram,
      academicYear: source.academicYear,
      bio: source.bio,
      interests: source.interests,
      connectionIntents: source.connectionIntents,
    };
  }

  toPublic(source: PublicProfileSource) {
    if (!source.profile) return null;
    const verified = source.collegeVerification?.status === 'VERIFIED';
    return {
      displayName: source.profile.displayName,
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
