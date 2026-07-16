import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'ops-audit',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="main-content-header">
      <h2 class="page-title">
        <span class="material-icons-outlined" style="vertical-align: middle; margin-right: 8px;">history</span>
        Audit Trail
      </h2>
    </div>

    <div class="main-content-body fade-in">
      <div class="card">
        <div class="card-header">
          <h3>Recent Events</h3>
          <span style="color: var(--text-secondary); font-size: 13px;">{{ events.length }} events</span>
        </div>
        <div class="card-body" style="padding: 0;">
          <div *ngIf="events.length > 0" style="max-height: 600px; overflow-y: auto;">
            <div *ngFor="let event of events" style="padding: 16px 20px; border-bottom: 1px solid var(--border-color); display: flex; gap: 16px; align-items: flex-start;">
              <div style="min-width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center;"
                   [style.background]="getEventColor(event.eventType)">
                <span class="material-icons-outlined" style="font-size: 16px; color: white;">{{ getEventIcon(event.eventType) }}</span>
              </div>
              <div style="flex: 1;">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                  <span style="font-weight: 600; font-size: 13px;">{{ formatEventType(event.eventType) }}</span>
                  <span style="color: var(--text-secondary); font-size: 12px;">{{ event.createdAt | date:'medium' }}</span>
                </div>
                <p style="color: var(--text-secondary); font-size: 13px; margin-top: 4px;" *ngIf="event.details">
                  {{ event.details }}
                </p>
                <div style="margin-top: 4px; font-size: 11px; color: var(--neutral-500);">
                  {{ event.entityType }}/{{ event.entityId?.substring(0, 8) }} · by {{ event.userId }}
                </div>
              </div>
            </div>
          </div>

          <div *ngIf="events.length === 0 && !loading" style="text-align: center; padding: 60px 0;">
            <span class="material-icons-outlined" style="font-size: 48px; color: var(--neutral-400);">event_note</span>
            <p style="margin-top: 16px; color: var(--text-secondary);">No audit events yet. Request an investigation to create audit entries.</p>
          </div>

          <div *ngIf="loading" style="text-align: center; padding: 60px 0;">
            <span class="material-icons-outlined" style="font-size: 48px; color: var(--neutral-400); animation: pulse 1.5s infinite;">hourglass_top</span>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class AuditComponent implements OnInit {
  events: any[] = [];
  loading = true;

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.api.getRecentAuditEvents(100).subscribe({
      next: (data) => {
        this.events = data;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      },
    });
  }

  getEventIcon(type: string): string {
    const icons: Record<string, string> = {
      ANALYSIS_REQUESTED: 'science',
      ANALYSIS_PLAN_CREATED: 'assignment',
      TOOL_CALLED: 'build',
      BRIEF_GENERATED: 'description',
      VALIDATION_PASSED: 'check_circle',
      VALIDATION_FAILED: 'error',
      REVIEW_APPROVED: 'thumb_up',
      REVIEW_REJECTED: 'thumb_down',
      REVISION_REQUESTED: 'edit_note',
      DEMO_RESET: 'refresh',
    };
    return icons[type] || 'info';
  }

  getEventColor(type: string): string {
    if (type.includes('APPROVED') || type.includes('PASSED')) return 'var(--success-500)';
    if (type.includes('REJECTED') || type.includes('FAILED')) return 'var(--error-500)';
    if (type.includes('REQUESTED') || type.includes('REVISION')) return 'var(--warn-400)';
    return 'var(--primary-500)';
  }

  formatEventType(type: string): string {
    return type.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
  }
}
