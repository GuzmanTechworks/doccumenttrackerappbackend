import { Injectable } from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';

@Injectable()
export class DocumentsService {
  constructor(private prisma: PrismaService) {}

  async findByCode(code: string) {
    const document = await this.prisma.documents.findFirst({
      where: {
        QrCode: code,
        IsDeleted: false,
      },
      include: {
        DocumentHistories: {
          where: {
            IsDeleted: false,
          },
          orderBy: {
            CreatedAt: 'desc',
          },
        },
        DocumentTypes: true,
        Senders: true,
      },
    });

    if (!document) {
      return null;
    }

    const history = document.DocumentHistories;

    const userIds = history.map((h) => h.UserId).filter(Boolean);

    const userRoles = await this.prisma.userRoles.findMany({
      where: {
        UserId: {
          in: userIds,
        },
        IsDeleted: false,
      },
      include: {
        Senders: true,
        Roles: true,
      },
    });

    const getUserInfo = (userId: string) => {
      const userRole = userRoles.find((u) => u.UserId === userId);

      return {
        userId,
        role: userRole?.Roles?.Name ?? null,
        office: userRole?.Senders?.Description ?? null,
        senderCode: userRole?.Senders?.SenderCode ?? null,
      };
    };

    const latest = history.length > 0 ? history[0] : null;
    const latestUser = latest ? getUserInfo(latest.UserId) : null;

    return {
      id: document.Id,
      code: document.QrCode,

      // Document details
      details: document.Details,
      documentTypeId: document.DocumentTypeId,
      documentType: document.DocumentTypes?.Name,
      senderId: document.SenderId,
      senderName: document.SenderName,
      senderOffice: document.Senders?.Description,

      encodedById: document.EncodedById,
      isPending: document.IsPending,
      createdAt: document.CreatedAt,
      updatedAt: document.UpdatedAt,
      dateEncoded: document.DateEncoded,

      // Current status
      currentStatus: latest ? latest.Status : 'Received',
      currentActivity: latest ? latest.Activity : 'NEW',

      // User who last released/received/updated
      currentUserId: latestUser?.userId ?? null,
      currentUserRole: latestUser?.role ?? null,
      currentOffice: latestUser?.office ?? document.SenderName,
      currentEmployee: latestUser?.office ?? document.SenderName,

      history:
        history.length > 0
          ? history.map((h) => {
              const actionUser = getUserInfo(h.UserId);

              return {
                userId: h.UserId,
                employeeName: actionUser.office ?? document.SenderName,
                role: actionUser.role,
                senderCode: actionUser.senderCode,
                status: h.Status,
                activity: h.Activity,
                date: h.CreatedAt,
              };
            })
          : [
              {
                userId: document.EncodedById,
                employeeName: document.SenderName,
                role: null,
                senderCode: null,
                status: 'Document Registered',
                activity: 'NEW',
                date: document.CreatedAt ?? new Date(),
              },
            ],
    };
  }
}