import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminDashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getStats() {
    const [
      totalUsers,
      verifiedUsers,
      unverifiedUsers,
      activeUsers,
      suspendedUsers,
      bannedUsers,
      totalColleges,
      collegesWithStudents,
      totalEvents,
      upcomingEvents,
      totalClubs,
      activeClubs,
      openReports,
      totalAdmins,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.collegeVerification.count({ where: { status: 'VERIFIED' } }),
      this.prisma.collegeVerification.count({ where: { status: { not: 'VERIFIED' } } }),
      this.prisma.user.count({ where: { status: 'ACTIVE' } }),
      this.prisma.user.count({ where: { status: 'SUSPENDED' } }),
      this.prisma.user.count({ where: { status: 'DELETED' } }), // Assuming DELETED means banned for now
      this.prisma.college.count(),
      this.prisma.collegeVerification.groupBy({ by: ['collegeId'] }).then((res) => res.length),
      this.prisma.event.count(),
      this.prisma.event.count({ where: { startTime: { gte: new Date() } } }),
      this.prisma.club.count(),
      this.prisma.club.count({ where: { status: 'ACTIVE' } }),
      this.prisma.report.count({ where: { status: 'OPEN' } }),
      this.prisma.user.count({ where: { role: 'ADMIN' } }),
    ]);

    return {
      users: {
        total: totalUsers,
        verified: verifiedUsers,
        unverified: unverifiedUsers,
        active: activeUsers,
        suspended: suspendedUsers,
        banned: bannedUsers,
        admins: totalAdmins,
      },
      colleges: {
        total: totalColleges,
        withStudents: collegesWithStudents,
      },
      events: {
        total: totalEvents,
        upcoming: upcomingEvents,
      },
      Clubs: {
        total: totalClubs,
        active: activeClubs,
      },
      moderation: {
        openReports: openReports,
      },
    };
  }
}
