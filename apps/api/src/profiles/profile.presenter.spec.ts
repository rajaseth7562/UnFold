import { ProfilePresenter } from './profile.presenter';

describe('ProfilePresenter', () => {
  const presenter = new ProfilePresenter();
  const source = {
    profile: {
      displayName: 'Aarav',
      dateOfBirth: new Date('2003-01-01'),
      courseProgram: 'Computer Science',
      academicYear: 3,
      bio: 'Likes music',
      interests: ['Music'],
      connectionIntents: ['FRIENDSHIP'],
      passwordHash: 'never-serialized',
      institutionalEmail: 'private@college.edu',
      registrationNumber: 'private',
      verificationCode: 'private',
      verificationAttempt: { id: 'private' },
      internalSecurityMetadata: 'private',
    },
    collegeVerification: { status: 'VERIFIED', college: { officialName: 'NIT Jamshedpur' } },
  };

  it('uses an explicit allow-list for the public profile', () => {
    const publicProfile = presenter.toPublic(source);
    expect(publicProfile).toEqual(
      expect.objectContaining({
        displayName: 'Aarav',
        collegeName: 'NIT Jamshedpur',
        isCampusVerified: true,
      }),
    );
    expect(Object.keys(publicProfile ?? {})).toEqual([
      'displayName',
      'age',
      'collegeName',
      'isCampusVerified',
      'courseProgram',
      'academicYear',
      'bio',
      'interests',
      'connectionIntents',
    ]);
  });

  it('never exposes DOB, authentication, institutional email, or verification metadata publicly', () => {
    const serialized = JSON.stringify(presenter.toPublic(source));
    for (const secret of [
      '2003-01-01',
      'never-serialized',
      'private@college.edu',
      'verificationAttempt',
    ]) {
      expect(serialized).not.toContain(secret);
    }
  });

  it('keeps own and public representations distinct', () => {
    const own = presenter.toOwn(source.profile);
    const publicProfile = presenter.toPublic(source);
    expect(own).toHaveProperty('dateOfBirth');
    expect(publicProfile).not.toHaveProperty('dateOfBirth');
  });

  it('does not present an unverified college as verified', () => {
    const publicProfile = presenter.toPublic({
      ...source,
      collegeVerification: { ...source.collegeVerification, status: 'PENDING' },
    });
    expect(publicProfile).toMatchObject({ isCampusVerified: false, collegeName: null });
  });
});
