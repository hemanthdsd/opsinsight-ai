import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'ops-deviations',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="main-content-header">
      <h2 class="page-title">
        <span class="material-icons-outlined" style="vertical-align: middle; margin-right: 8px;">warning_amber</span>
        Deviation Workbench
      </h2>
    </div>

    <div class="main-content-body fade-in">
      <div class="card">
        <div class="card-header">
          <h3>All Deviations</h3>
          <span style="color: var(--text-secondary); font-size: 13px;">
            {{ deviations.length }} total
          </span>
        </div>
        <div class="card-body" style="padding: 0;">
          <table class="data-table" *ngIf="deviations.length > 0">
            <thead>
              <tr>
                <th>Number</th>
                <th>Title</th>
                <th>Severity</th>
                <th>Status</th>
                <th>Line</th>
                <th>Reported</th>
                <th>Age (days)</th>
                <th>AI Analysis</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let dev of deviations" class="clickable" [routerLink]="['/deviations', dev.id]">
                <td style="font-weight: 600; font-family: 'JetBrains Mono', monospace; font-size: 12px;">
                  {{ dev.deviationNumber }}
                </td>
                <td style="max-width: 300px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                  {{ dev.title }}
                </td>
                <td>
                  <span class="status-badge"
                    [class.critical]="dev.severity === 'CRITICAL'"
                    [class.major]="dev.severity === 'MAJOR'"
                    [class.minor]="dev.severity === 'MINOR'">
                    {{ dev.severity }}
                  </span>
                </td>
                <td>
                  <span class="status-badge"
                    [class.open]="dev.status === 'OPEN'"
                    [class.investigating]="dev.status === 'UNDER_INVESTIGATION'"
                    [class.pending]="dev.status === 'PENDING_REVIEW'"
                    [class.closed]="dev.status === 'CLOSED'">
                    {{ dev.status.replace('_', ' ') }}
                  </span>
                </td>
                <td>{{ dev.lineName }}</td>
                <td>{{ dev.reportedAt | date:'mediumDate' }}</td>
                <td [style.color]="dev.ageDays > 14 ? 'var(--error-500)' : dev.ageDays > 7 ? 'var(--warn-500)' : 'inherit'">
                  {{ dev.ageDays }}
                </td>
                <td>
                  <span *ngIf="dev.hasAIAnalysis" class="status-badge demo" title="AI analysis available">
                    <span class="material-icons-outlined" style="font-size: 14px;">smart_toy</span>
                    Yes
                  </span>
                  <span *ngIf="!dev.hasAIAnalysis" style="color: var(--text-secondary);">—</span>
                </td>
              </tr>
            </tbody>
          </table>

          <div *ngIf="loading" style="text-align: center; padding: 60px 0;">
            <span class="material-icons-outlined" style="font-size: 48px; color: var(--neutral-400); animation: pulse 1.5s infinite;">hourglass_top</span>
            <p style="margin-top: 16px; color: var(--text-secondary);">Loading deviations...</p>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class DeviationsComponent implements OnInit {
  deviations: any[] = [];
  loading = true;

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.api.getDeviations().subscribe({
      next: (data) => {
        this.deviations = data;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      },
    });
  }
}
