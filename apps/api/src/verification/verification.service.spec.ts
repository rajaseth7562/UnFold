import * as bcrypt from 'bcryptjs';
import { BadRequestException } from '@nestjs/common';
import { VerificationService } from './verification.service';

const activeAttempt = async (overrides = {}) => ({
  id: 'attempt-a',
  collegeVerificationId: 'claim-a',
  collegeId: 'college-a',
  codeHash: await bcrypt.hash('111111', 4),
  failedCodeAttempts: 0,
  ...overrides,
});

function createService() {
  const prisma = {
    college: { findFirst: jest.fn() },
    collegeVerification: { findUnique: jest.fn(), upsert: jest.fn(), update: jest.fn() },
    verificationAttempt: {
      count: jest.fn(),
      create: jest.fn(),
      delete: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
      updateMany: jest.fn(),
    },
    $transaction: jest.fn(),
  };
  const crypto = { encrypt: jest.fn().mockReturnValue('encrypted') };
  const mailer = { sendCode: jest.fn().mockResolvedValue(undefined) };
  const codes = { generate: jest.fn().mockReturnValue('111111') };
  return {
    service: new VerificationService(
      prisma as never,
      crypto as never,
      mailer as never,
      codes as never,
    ),
    prisma,
    mailer,
  };
}

describe('VerificationService integrity', () => {
  it('verifies College A only when its active code matches', async () => {
    const { service, prisma } = createService();
    prisma.collegeVerification.findUnique.mockResolvedValue({
      id: 'claim-a',
      collegeId: 'college-a',
    });
    prisma.verificationAttempt.findFirst.mockResolvedValue(await activeAttempt());
    prisma.verificationAttempt.update.mockResolvedValue({});
    prisma.collegeVerification.update.mockResolvedValue({});
    prisma.$transaction.mockResolvedValue([]);
    await expect(service.confirmEmailVerification('user-a', { code: '111111' })).resolves.toEqual({
      status: 'VERIFIED',
    });
  });

  it('invalidates College A attempts when the user selects College B', async () => {
    const { service, prisma } = createService();
    prisma.college.findFirst.mockResolvedValue({ id: 'college-b' });
    prisma.collegeVerification.findUnique.mockResolvedValue({
      id: 'claim-a',
      collegeId: 'college-a',
    });
    prisma.verificationAttempt.updateMany.mockResolvedValue({ count: 1 });
    prisma.collegeVerification.upsert.mockResolvedValue({});
    await service.selectCollege('user-a', { collegeId: 'college-b' });
    expect(prisma.verificationAttempt.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({ data: { invalidatedAt: expect.any(Date) } }),
    );
  });

  it('rejects an old College A code after the claim targets College B', async () => {
    const { service, prisma } = createService();
    prisma.collegeVerification.findUnique.mockResolvedValue({
      id: 'claim-a',
      collegeId: 'college-b',
    });
    prisma.verificationAttempt.findFirst.mockResolvedValue(null);
    await expect(
      service.confirmEmailVerification('user-a', { code: '111111' }),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.verificationAttempt.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ collegeId: 'college-b', invalidatedAt: null }),
      }),
    );
  });

  it('invalidates the first code before sending a second code', async () => {
    const { service, prisma, mailer } = createService();
    prisma.collegeVerification.findUnique.mockResolvedValue({
      id: 'claim-a',
      collegeId: 'college-a',
      college: { officialName: 'College A', domains: [{ domain: 'college-a.edu' }] },
    });
    prisma.verificationAttempt.count.mockResolvedValue(1);
    prisma.verificationAttempt.updateMany.mockResolvedValue({ count: 1 });
    prisma.verificationAttempt.create.mockResolvedValue({ id: 'attempt-b' });
    await service.startEmailVerification('user-a', { institutionalEmail: 'student@college-a.edu' });
    expect(prisma.verificationAttempt.updateMany).toHaveBeenCalled();
    expect(prisma.verificationAttempt.create).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ collegeId: 'college-a' }) }),
    );
    expect(mailer.sendCode).toHaveBeenCalled();
  });

  it('accepts the newest code for College A after a resend', async () => {
    const { service, prisma } = createService();
    prisma.collegeVerification.findUnique.mockResolvedValue({
      id: 'claim-a',
      collegeId: 'college-a',
    });
    prisma.verificationAttempt.findFirst.mockResolvedValue(
      await activeAttempt({ id: 'attempt-b' }),
    );
    prisma.verificationAttempt.update.mockResolvedValue({});
    prisma.collegeVerification.update.mockResolvedValue({});
    prisma.$transaction.mockResolvedValue([]);
    await expect(service.confirmEmailVerification('user-a', { code: '111111' })).resolves.toEqual({
      status: 'VERIFIED',
    });
  });

  it('rejects confirmation for another user claim', async () => {
    const { service, prisma } = createService();
    prisma.collegeVerification.findUnique.mockResolvedValueOnce(null);
    await expect(
      service.confirmEmailVerification('user-b', { code: '111111' }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rejects an expired attempt', async () => {
    const { service, prisma } = createService();
    prisma.collegeVerification.findUnique.mockResolvedValue({
      id: 'claim-a',
      collegeId: 'college-a',
    });
    prisma.verificationAttempt.findFirst.mockResolvedValue(null);
    await expect(
      service.confirmEmailVerification('user-a', { code: '111111' }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rejects a consumed attempt', async () => {
    const { service, prisma } = createService();
    prisma.collegeVerification.findUnique.mockResolvedValue({
      id: 'claim-a',
      collegeId: 'college-a',
    });
    prisma.verificationAttempt.findFirst.mockResolvedValue(null);
    await expect(
      service.confirmEmailVerification('user-a', { code: '111111' }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rejects an invalidated attempt', async () => {
    const { service, prisma } = createService();
    prisma.collegeVerification.findUnique.mockResolvedValue({
      id: 'claim-a',
      collegeId: 'college-a',
    });
    prisma.verificationAttempt.findFirst.mockResolvedValue(null);
    await expect(
      service.confirmEmailVerification('user-a', { code: '111111' }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});
