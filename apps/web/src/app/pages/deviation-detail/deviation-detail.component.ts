import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'ops-deviation-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="main-content-header">
      <h2 class="page-title">
        <a routerLink="/deviations" style="color: var(--text-secondary);">
          <span class="material-icons-outlined" style="vertical-align: middle;">arrow_back</span>
        </a>
        <span style="margin-left: 12px;">
          {{ deviation?.deviationNumber }} — {{ deviation?.title }}
        </span>
      </h2>
    </div>

    <div class="main-content-body fade-in" *ngIf="deviation">
      <!-- Header Info -->
      <div class="kpi-grid" style="margin-bottom: 24px;">
        <div class="kpi-card" [class.severity-critical]="deviation.severity === 'CRITICAL'">
          <span class="kpi-label">Severity</span>
          <span class="status-badge"
            [class.critical]="deviation.severity === 'CRITICAL'"
            [class.major]="deviation.severity === 'MAJOR'"
            [class.minor]="deviation.severity === 'MINOR'"
            style="font-size: 14px; padding: 6px 14px;">
            {{ deviation.severity }}
          </span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Status</span>
          <span class="status-badge investigating" style="font-size: 14px; padding: 6px 14px;">
            {{ deviation.status }}
          </span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Production Line</span>
          <span class="kpi-value" style="font-size: 18px;">{{ deviation.lineName }}</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Reported By</span>
          <span class="kpi-value" style="font-size: 14px;">{{ deviation.reportedBy }}</span>
          <span class="kpi-change neutral">{{ deviation.reportedAt | date:'medium' }}</span>
        </div>
      </div>

      <!-- Description -->
      <div class="card" style="margin-bottom: 24px;">
        <div class="card-header">
          <h3>Description</h3>
        </div>
        <div class="card-body">
          <p>{{ deviation.description }}</p>
          <p *ngIf="deviation.impactSummary" style="margin-top: 12px; padding: 12px; background: var(--error-50); border-radius: var(--radius-sm);">
            <strong>Impact:</strong> {{ deviation.impactSummary }}
          </p>
        </div>
      </div>

      <!-- Linked Records Grid -->
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 24px;">
        <!-- Linked Production Runs -->
        <div class="card">
          <div class="card-header">
            <h3>Linked Production Runs</h3>
            <span style="color: var(--text-secondary); font-size: 13px;">{{ deviation.linkedRuns?.length || 0 }}</span>
          </div>
          <div class="card-body">
            <div *ngIf="deviation.linkedRuns?.length > 0">
              <div *ngFor="let run of deviation.linkedRuns" style="padding: 8px 0; border-bottom: 1px solid var(--border-color);">
                <span style="font-family: 'JetBrains Mono', monospace; font-size: 12px; color: var(--primary-500);">{{ run.runNumber }}</span>
                <span style="color: var(--text-secondary); margin-left: 12px;">{{ run.date | date:'shortDate' }}</span>
              </div>
            </div>
            <p *ngIf="!deviation.linkedRuns?.length" style="color: var(--text-secondary);">No linked runs</p>
          </div>
        </div>

        <!-- Linked Quality Tests -->
        <div class="card">
          <div class="card-header">
            <h3>Linked Quality Tests</h3>
            <span style="color: var(--text-secondary); font-size: 13px;">{{ deviation.linkedQualityTests?.length || 0 }}</span>
          </div>
          <div class="card-body">
            <div *ngIf="deviation.linkedQualityTests?.length > 0">
              <div *ngFor="let test of deviation.linkedQualityTests" style="padding: 8px 0; border-bottom: 1px solid var(--border-color);">
                <span>{{ test.testType }}</span>
                <span class="status-badge" [class.critical]="test.result === 'FAIL'" [class.approved]="test.result === 'PASS'" style="margin-left: 8px;">
                  {{ test.result }}
                </span>
              </div>
            </div>
            <p *ngIf="!deviation.linkedQualityTests?.length" style="color: var(--text-secondary);">No linked tests</p>
          </div>
        </div>

        <!-- Linked Material Lots -->
        <div class="card">
          <div class="card-header">
            <h3>Linked Material Lots</h3>
          </div>
          <div class="card-body">
            <div *ngIf="deviation.linkedMaterialLots?.length > 0">
              <div *ngFor="let lot of deviation.linkedMaterialLots" style="padding: 8px 0; border-bottom: 1px solid var(--border-color);">
                <span class="evidence-tag">{{ lot.lotNumber }}</span>
              </div>
            </div>
            <p *ngIf="!deviation.linkedMaterialLots?.length" style="color: var(--text-secondary);">No linked lots</p>
          </div>
        </div>

        <!-- Maintenance Events -->
        <div class="card">
          <div class="card-header">
            <h3>Maintenance Events</h3>
          </div>
          <div class="card-body">
            <div *ngIf="deviation.maintenanceEvents?.length > 0">
              <div *ngFor="let maint of deviation.maintenanceEvents" style="padding: 8px 0; border-bottom: 1px solid var(--border-color);">
                <span>{{ maint.type }}</span>
                <span class="status-badge" [class.critical]="maint.status === 'OVERDUE'" [class.approved]="maint.status === 'COMPLETED'" style="margin-left: 8px;">
                  {{ maint.status }}
                </span>
                <span *ngIf="maint.daysOverdue" style="color: var(--error-500); font-size: 12px; margin-left: 8px;">
                  {{ maint.daysOverdue }}d overdue
                </span>
              </div>
            </div>
            <p *ngIf="!deviation.maintenanceEvents?.length" style="color: var(--text-secondary);">No maintenance events</p>
          </div>
        </div>
      </div>

      <!-- AI Investigation Section -->
      <div class="card" style="margin-bottom: 24px;">
        <div class="card-header" style="background: linear-gradient(135deg, var(--primary-50) 0%, #e3f2fd 100%);">
          <h3>
            <span class="material-icons-outlined" style="vertical-align: middle; margin-right: 8px;">smart_toy</span>
            AI-Assisted Investigation
          </h3>
          <span class="status-badge demo" *ngIf="!investigationResult">Ready</span>
        </div>
        <div class="card-body">
          <!-- Question Input -->
          <div *ngIf="!investigationResult && !investigating" style="margin-bottom: 16px;">
            <label for="investigation-question" style="display: block; margin-bottom: 8px; font-weight: 600;">
              Ask about this deviation:
            </label>
            <div style="display: flex; gap: 12px;">
              <input
                id="investigation-question"
                type="text"
                [(ngModel)]="question"
                placeholder="e.g., Why did yield fall on AM-03 last week?"
                style="flex: 1; padding: 10px 14px; border: 1px solid var(--border-color); border-radius: var(--radius-md); font-family: inherit; font-size: 14px;"
                (keydown.enter)="requestInvestigation()"
              />
              <button class="btn btn-primary" (click)="requestInvestigation()" id="request-investigation-btn">
                <span class="material-icons-outlined">science</span>
                Investigate
              </button>
            </div>
            <p style="font-size: 12px; color: var(--text-secondary); margin-top: 8px;">
              The AI will create an analysis plan, call approved deterministic tools, and generate a structured brief with evidence citations.
            </p>
          </div>

          <!-- Investigating State -->
          <div *ngIf="investigating" style="text-align: center; padding: 40px;">
            <span class="material-icons-outlined" style="font-size: 48px; color: var(--primary-400); animation: pulse 1.5s infinite;">psychology</span>
            <p style="margin-top: 16px; font-weight: 600;">Executing investigation workflow...</p>
            <p style="color: var(--text-secondary); font-size: 13px; margin-top: 4px;">
              Calling deterministic tools, gathering evidence, comparing similar cases
            </p>
          </div>

          <!-- Investigation Result -->
          <div *ngIf="investigationResult">
            <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 16px;">
              <span class="status-badge approved">Investigation Complete</span>
              <span style="color: var(--text-secondary); font-size: 12px;">
                {{ investigationResult.latencyMs }}ms · {{ investigationResult.isDemoFallback ? 'Deterministic Fallback' : 'Gemini API' }}
              </span>
            </div>
            <a [routerLink]="['/investigation', investigationResult.id]" class="btn btn-primary">
              <span class="material-icons-outlined">description</span>
              View Full Investigation Brief
            </a>
          </div>
        </div>
      </div>

      <!-- Previous Analyses -->
      <div class="card" *ngIf="deviation.analyses?.length > 0">
        <div class="card-header">
          <h3>Previous Analyses</h3>
        </div>
        <div class="card-body" style="padding: 0;">
          <table class="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Status</th>
                <th>Confidence</th>
                <th>Mode</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let analysis of deviation.analyses">
                <td>{{ analysis.createdAt | date:'medium' }}</td>
                <td>
                  <span class="status-badge"
                    [class.approved]="analysis.status === 'REVIEWED'"
                    [class.investigating]="analysis.status === 'COMPLETED'"
                    [class.critical]="analysis.status === 'FAILED'">
                    {{ analysis.status }}
                  </span>
                </td>
                <td>{{ analysis.confidence ? (analysis.confidence * 100 | number:'1.0-0') + '%' : '—' }}</td>
                <td>
                  <span class="status-badge demo" *ngIf="analysis.isDemoFallback">Fallback</span>
                  <span *ngIf="!analysis.isDemoFallback">Live</span>
                </td>
                <td>
                  <a [routerLink]="['/investigation', analysis.id]" class="btn btn-ghost" style="padding: 4px 8px;">View</a>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Loading -->
    <div *ngIf="!deviation && loading" class="main-content-body" style="text-align: center; padding: 80px 0;">
      <span class="material-icons-outlined" style="font-size: 48px; color: var(--neutral-400); animation: pulse 1.5s infinite;">hourglass_top</span>
      <p style="margin-top: 16px; color: var(--text-secondary);">Loading deviation detail...</p>
    </div>
  `,
})
export class DeviationDetailComponent implements OnInit {
  deviation: any = null;
  loading = true;
  question = 'Why did yield fall on AM-03 last week?';
  investigating = false;
  investigationResult: any = null;

  constructor(
    private api: ApiService,
    private route: ActivatedRoute,
    private router: Router,
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.api.getDeviation(id).subscribe({
        next: (data) => {
          this.deviation = data;
          this.loading = false;
        },
        error: () => {
          this.loading = false;
        },
      });
    }
  }

  requestInvestigation(): void {
    if (!this.deviation || !this.question.trim()) return;

    this.investigating = true;
    this.api.requestInvestigation(this.deviation.id, this.question).subscribe({
      next: (result) => {
        this.investigationResult = result;
        this.investigating = false;
        this.router.navigate(['/investigation', result.id]);
      },
      error: (err) => {
        this.investigating = false;
        console.error('Investigation failed:', err);
      },
    });
  }
}
