/**
 * Audit Service — Append-only audit event logging.
 */

import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditEventEntity } from '../../database/entities/audit-event.entity';

interface LogEventParams {
  entityType: string;
  entityId: string;
  eventType: string;
  userId: string;
  details?: string | null;
  metadata?: Record<string, unknown> | null;
}

@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);

  constructor(
    @InjectRepository(AuditEventEntity)
    private readonly auditRepo: Repository<AuditEventEntity>,
  ) {}

  async logEvent(params: LogEventParams): Promise<AuditEventEntity> {
    const event = this.auditRepo.create({
      entityType: params.entityType,
      entityId: params.entityId,
      eventType: params.eventType,
      userId: params.userId,
      details: params.details ?? null,
      metadata: params.metadata ?? null,
    });

    const saved = await this.auditRepo.save(event);
    this.logger.log(`Audit: ${params.eventType} on ${params.entityType}/${params.entityId} by ${params.userId}`);
    return saved;
  }

  async getEventsForEntity(entityType: string, entityId: string): Promise<AuditEventEntity[]> {
    return this.auditRepo.find({
      where: { entityType, entityId },
      order: { createdAt: 'ASC' },
    });
  }

  async getRecentEvents(limit: number = 50): Promise<AuditEventEntity[]> {
    return this.auditRepo.find({
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }
}
