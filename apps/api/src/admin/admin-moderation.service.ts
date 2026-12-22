import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ReportStatus, AdminAction, Prisma } from '@prisma/client';

@Injectable()
export class AdminModerationService {
  constructor(private readonly prisma: PrismaService) {}

  async listReports(status?: string) {
    const where: Prisma.ReportWhereInput = {};
    if (status) {
      where.status = status as ReportStatus;
    }

    return this.prisma.report.findMany({
      where,
      include: {
        reporter: { select: { id: true, email: true, profile: { select: { displayName: true } } } },
        resolvedBy: { select: { id: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  async updateReportStatus(
    id: string,
    status: ReportStatus,
    adminId: string,
    resolutionNote?: string,
  ) {
    const report = await this.prisma.report.update({
      where: { id },
      data: {
        status,
        resolvedById: adminId,
        resolutionNote,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        adminId,
        action: AdminAction.RESOLVE_REPORT,
        targetResource: id,
        metadata: { newStatus: status, resolutionNote },
      },
    });

    return report;
  }

  async listAuditLogs(filters: { action?: string; adminId?: string }) {
    const where: Prisma.AuditLogWhereInput = {};
    if (filters.action) where.action = filters.action as AdminAction;
    if (filters.adminId) where.adminId = filters.adminId;

    return this.prisma.auditLog.findMany({
      where,
      include: {
        admin: { select: { email: true, profile: { select: { displayName: true } } } },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }
}
