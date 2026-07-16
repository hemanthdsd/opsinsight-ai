import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'ops-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="main-content-header">
      <h2 class="page-title">
        <span class="material-icons-outlined" style="vertical-align: middle; margin-right: 8px;">dashboard</span>
        Executive Dashboard
      </h2>
      <div class="header-actions">
        <button class="btn btn-primary btn-lg" id="start-demo-btn" (click)="startDemo()">
          <span class="material-icons-outlined">play_circle</span>
          Start Guided Demo
        </button>
      </div>
    </div>

    <div class="main-content-body fade-in">
      <!-- KPI Summary Cards -->
      <div class="kpi-grid" *ngIf="kpiData">
        <div class="kpi-card highlight" id="kpi-yield">
          <span class="kpi-label">Overall Yield</span>
          <span class="kpi-value">{{ (kpiData.overallYield * 100) | number:'1.1-1' }}%</span>
          <span class="kpi-change" [class.negative]="kpiData.overallYield < 0.95" [class.positive]="kpiData.overallYield >= 0.95">
            <span class="material-icons-outlined" style="font-size: 14px;">
              {{ kpiData.overallYield >= 0.95 ? 'trending_up' : 'trending_down' }}
            </span>
            Target: 95.0%
          </span>
        </div>

        <div class="kpi-card" id="kpi-fpy">
          <span class="kpi-label">First Pass Yield</span>
          <span class="kpi-value">{{ (kpiData.firstPassYield * 100) | number:'1.1-1' }}%</span>
          <span class="kpi-change neutral">FPY metric</span>
        </div>

        <div class="kpi-card" id="kpi-scrap">
          <span class="kpi-label">Scrap Rate</span>
          <span class="kpi-value">{{ (kpiData.scrapRate * 100) | number:'1.1-1' }}%</span>
          <span class="kpi-change" [class.negative]="kpiData.scrapRate > 0.03" [class.positive]="kpiData.scrapRate <= 0.03">
            {{ kpiData.scrapRate > 0.03 ? 'Above target' : 'Within target' }}
          </span>
        </div>

        <div class="kpi-card" id="kpi-cycle-time">
          <span class="kpi-label">Avg Cycle Time</span>
          <span class="kpi-value">{{ kpiData.avgCycleTimeMinutes | number:'1.0-0' }}m</span>
          <span class="kpi-change neutral">Minutes per run</span>
        </div>

        <div class="kpi-card severity-critical" id="kpi-open-deviations">
          <span class="kpi-label">Open Deviations</span>
          <span class="kpi-value">{{ kpiData.openDeviations }}</span>
          <span class="kpi-change negative" *ngIf="kpiData.highSeverityDeviations > 0">
            {{ kpiData.highSeverityDeviations }} high severity
          </span>
        </div>

        <div class="kpi-card" id="kpi-rework">
          <span class="kpi-label">Rework Rate</span>
          <span class="kpi-value">{{ (kpiData.reworkRate * 100) | number:'1.1-1' }}%</span>
          <span class="kpi-change neutral">Rework metric</span>
        </div>

        <div class="kpi-card severity-major" id="kpi-awaiting-review">
          <span class="kpi-label">Analyses Awaiting Review</span>
          <span class="kpi-value">{{ kpiData.analysesAwaitingReview }}</span>
          <span class="kpi-change" [class.negative]="kpiData.analysesAwaitingReview > 0">
            Require human review
          </span>
        </div>

        <div class="kpi-card highlight" id="kpi-opportunity">
          <span class="kpi-label">Est. Opportunity Value</span>
          <span class="kpi-value">€{{ kpiData.estimatedOpportunityValue | number:'1.0-0' }}</span>
          <span class="kpi-change neutral">Fictional assumption</span>
        </div>
      </div>

      <!-- Loading State -->
      <div *ngIf="!kpiData && !error" style="text-align: center; padding: 60px 0;">
        <span class="material-icons-outlined" style="font-size: 48px; color: var(--neutral-400); animation: pulse 1.5s infinite;">hourglass_top</span>
        <p style="margin-top: 16px; color: var(--text-secondary);">Loading dashboard data...</p>
        <p style="margin-top: 4px; color: var(--text-secondary); font-size: 12px;">Ensure the API server is running on port 3000</p>
      </div>

      <!-- Error State -->
      <div *ngIf="error" class="card" style="margin-bottom: 24px;">
        <div class="card-body" style="text-align: center; padding: 40px;">
          <span class="material-icons-outlined" style="font-size: 48px; color: var(--warn-400);">cloud_off</span>
          <h3 style="margin-top: 16px;">API Not Available</h3>
          <p style="color: var(--text-secondary); margin-top: 8px;">
            Unable to connect to the OpsInsight AI API. Please ensure:
          </p>
          <ul style="text-align: left; display: inline-block; margin-top: 12px; color: var(--text-secondary);">
            <li>PostgreSQL is running (<code>docker compose up -d postgres</code>)</li>
            <li>Database is seeded (<code>npm run db:seed</code>)</li>
            <li>API server is started (<code>npm run dev:api</code>)</li>
          </ul>
        </div>
      </div>

      <!-- Top Defect Categories -->
      <div class="card" *ngIf="kpiData" style="margin-bottom: 24px;">
        <div class="card-header">
          <h3>
            <span class="material-icons-outlined" style="vertical-align: middle; margin-right: 8px; font-size: 18px;">bar_chart</span>
            Top Defect Categories
          </h3>
        </div>
        <div class="card-body">
          <table class="data-table" *ngIf="kpiData.topDefectCategories?.length">
            <thead>
              <tr>
                <th>Category</th>
                <th>Count</th>
                <th>% of Failures</th>
                <th>Distribution</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let defect of kpiData.topDefectCategories">
                <td>
                  <span class="status-badge" [class.critical]="defect.percentage > 40">
                    {{ defect.category }}
                  </span>
                </td>
                <td>{{ defect.count }}</td>
                <td>{{ defect.percentage }}%</td>
                <td>
                  <div style="background: var(--neutral-200); border-radius: 4px; height: 8px; width: 200px;">
                    <div
                      [style.width.%]="defect.percentage"
                      [style.background]="defect.percentage > 40 ? 'var(--error-400)' : defect.percentage > 20 ? 'var(--warn-400)' : 'var(--primary-400)'"
                      style="height: 100%; border-radius: 4px; transition: width 0.5s ease;"
                    ></div>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
          <p *ngIf="!kpiData.topDefectCategories?.length" style="color: var(--text-secondary);">
            No defect data available for the selected period.
          </p>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="card" *ngIf="kpiData">
        <div class="card-header">
          <h3>
            <span class="material-icons-outlined" style="vertical-align: middle; margin-right: 8px; font-size: 18px;">flash_on</span>
            Quick Actions
          </h3>
        </div>
        <div class="card-body" style="display: flex; gap: 16px; flex-wrap: wrap;">
          <a routerLink="/deviations" class="btn btn-secondary" id="action-view-deviations">
            <span class="material-icons-outlined">warning_amber</span>
            View Open Deviations
          </a>
          <a routerLink="/audit" class="btn btn-secondary" id="action-view-audit">
            <span class="material-icons-outlined">history</span>
            View Audit Trail
          </a>
          <a routerLink="/about" class="btn btn-ghost" id="action-about">
            <span class="material-icons-outlined">info</span>
            About This Project
          </a>
        </div>
      </div>
    </div>
  `,
})
export class DashboardComponent implements OnInit {
  kpiData: any = null;
  error = false;
  demoDeviationId: string | null = null;

  constructor(private api: ApiService, private router: Router) {}

  ngOnInit(): void {
    this.api.getKPISummary().subscribe({
      next: (data) => {
        this.kpiData = data;
      },
      error: () => {
        this.error = true;
      },
    });

    this.api.getDeviations().subscribe({
      next: (deviations) => {
        const demoDev = deviations.find((d) => d.deviationNumber === 'DEV-287');
        if (demoDev) {
          this.demoDeviationId = demoDev.id;
        } else if (deviations.length > 0) {
          this.demoDeviationId = deviations[0].id;
        }
      }
    });
  }

  startDemo(): void {
    if (this.demoDeviationId) {
      this.router.navigate(['/deviations', this.demoDeviationId]);
    } else {
      this.router.navigate(['/deviations']);
    }
  }
}
