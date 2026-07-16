import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'ops-portfolio',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="main-content-header">
      <h2 class="page-title">
        <span class="material-icons-outlined" style="vertical-align: middle; margin-right: 8px;">grid_view</span>
        AI Use-Case Portfolio
      </h2>
    </div>

    <div class="main-content-body fade-in">
      <!-- Priority Ranking -->
      <div class="card" style="margin-bottom: 24px;">
        <div class="card-header">
          <h3>
            <span class="material-icons-outlined" style="vertical-align: middle; margin-right: 8px; font-size: 18px;">leaderboard</span>
            Priority Ranking (Deterministic Scoring)
          </h3>
          <span style="color: var(--text-secondary); font-size: 12px;">
            Score = 40% Value + 30% Feasibility + 20% Risk + 10% Speed
          </span>
        </div>
        <div class="card-body" style="padding: 0;">
          <table class="data-table" *ngIf="useCases.length > 0">
            <thead>
              <tr>
                <th style="width: 60px;">Rank</th>
                <th>Use Case</th>
                <th>Category</th>
                <th>Value</th>
                <th>Feasibility</th>
                <th>Risk</th>
                <th>Time</th>
                <th>Score</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let uc of useCases; let i = index" class="clickable" (click)="selectedUseCase = uc">
                <td style="text-align: center; font-weight: 700; font-size: 16px; color: var(--primary-500);">
                  {{ i + 1 }}
                </td>
                <td>
                  <strong>{{ uc.name }}</strong>
                  <div style="font-size: 12px; color: var(--text-secondary); margin-top: 2px;">{{ uc.id }}</div>
                </td>
                <td>
                  <span class="status-badge" [class.open]="uc.category === 'Quality'" [class.investigating]="uc.category === 'Operations'">
                    {{ uc.category }}
                  </span>
                </td>
                <td>
                  <div class="score-bar-container">
                    <div class="score-bar" [style.width.%]="uc.businessValue" [style.background]="getScoreColor(uc.businessValue)"></div>
                  </div>
                  <span style="font-size: 11px;">{{ uc.businessValue }}/100</span>
                </td>
                <td>
                  <div class="score-bar-container">
                    <div class="score-bar" [style.width.%]="uc.feasibility" [style.background]="getScoreColor(uc.feasibility)"></div>
                  </div>
                  <span style="font-size: 11px;">{{ uc.feasibility }}/100</span>
                </td>
                <td>
                  <span class="status-badge"
                    [class.critical]="uc.riskLevel === 'HIGH'"
                    [class.major]="uc.riskLevel === 'MEDIUM'"
                    [class.approved]="uc.riskLevel === 'LOW'">
                    {{ uc.riskLevel }}
                  </span>
                </td>
                <td>{{ uc.timeToValueWeeks }}w</td>
                <td style="font-weight: 700; font-size: 18px; color: var(--primary-700);">
                  {{ uc.priorityScore }}
                </td>
                <td>
                  <span class="status-badge"
                    [class.approved]="uc.status === 'IMPLEMENTED'"
                    [class.investigating]="uc.status === 'UNDER_REVIEW'"
                    [class.pending]="uc.status === 'PROPOSED'">
                    {{ uc.status.replace('_', ' ') }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Selected Use Case Detail -->
      <div class="card" *ngIf="selectedUseCase" style="margin-bottom: 24px;">
        <div class="card-header">
          <h3>{{ selectedUseCase.id }} — {{ selectedUseCase.name }}</h3>
        </div>
        <div class="card-body">
          <p style="margin-bottom: 16px;">{{ selectedUseCase.description }}</p>
          <h4 style="margin-bottom: 8px; font-size: 13px; text-transform: uppercase; color: var(--text-secondary); letter-spacing: 0.5px;">
            Assumptions (All Fictional)
          </h4>
          <ul style="padding-left: 20px;">
            <li *ngFor="let a of selectedUseCase.assumptions" style="padding: 4px 0; color: var(--text-secondary);">
              {{ a }}
            </li>
          </ul>
        </div>
      </div>

      <!-- Value vs Feasibility Matrix -->
      <div class="card" *ngIf="matrixData">
        <div class="card-header">
          <h3>
            <span class="material-icons-outlined" style="vertical-align: middle; margin-right: 8px; font-size: 18px;">bubble_chart</span>
            Value vs Feasibility Matrix
          </h3>
        </div>
        <div class="card-body">
          <div class="matrix-container" style="position: relative; width: 100%; height: 400px; border: 1px solid var(--border-color); border-radius: var(--radius-md); overflow: hidden;">
            <!-- Quadrant labels -->
            <div style="position: absolute; top: 8px; left: 8px; font-size: 10px; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 1px;">High Value / Low Feasibility</div>
            <div style="position: absolute; top: 8px; right: 8px; font-size: 10px; color: var(--success-500); text-transform: uppercase; letter-spacing: 1px; font-weight: 700;">★ Sweet Spot</div>
            <div style="position: absolute; bottom: 8px; left: 8px; font-size: 10px; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 1px;">Low Priority</div>
            <div style="position: absolute; bottom: 8px; right: 8px; font-size: 10px; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 1px;">Quick Wins</div>
            <!-- Quadrant lines -->
            <div style="position: absolute; left: 50%; top: 0; bottom: 0; border-left: 1px dashed var(--neutral-300);"></div>
            <div style="position: absolute; top: 50%; left: 0; right: 0; border-top: 1px dashed var(--neutral-300);"></div>
            <!-- Bubble data -->
            <div *ngFor="let item of matrixData.useCases"
                 [title]="item.name"
                 style="position: absolute; border-radius: 50%; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: transform 0.2s; font-size: 10px; font-weight: 700; color: white;"
                 [style.left.%]="item.x"
                 [style.bottom.%]="item.y"
                 [style.width.px]="item.size"
                 [style.height.px]="item.size"
                 [style.background]="item.color"
                 [style.transform]="'translate(-50%, 50%)'">
              {{ item.id }}
            </div>
          </div>
          <div style="display: flex; gap: 24px; margin-top: 16px; justify-content: center;">
            <div style="display: flex; align-items: center; gap: 6px; font-size: 12px;">
              <span style="width: 12px; height: 12px; border-radius: 50%; background: #2e7d32;"></span> Low Risk
            </div>
            <div style="display: flex; align-items: center; gap: 6px; font-size: 12px;">
              <span style="width: 12px; height: 12px; border-radius: 50%; background: #f57c00;"></span> Medium Risk
            </div>
            <div style="display: flex; align-items: center; gap: 6px; font-size: 12px;">
              <span style="width: 12px; height: 12px; border-radius: 50%; background: #d32f2f;"></span> High Risk
            </div>
          </div>
        </div>
      </div>

      <!-- Loading -->
      <div *ngIf="useCases.length === 0 && !error" style="text-align: center; padding: 60px 0;">
        <span class="material-icons-outlined" style="font-size: 48px; color: var(--neutral-400); animation: pulse 1.5s infinite;">hourglass_top</span>
        <p style="margin-top: 16px; color: var(--text-secondary);">Loading use-case portfolio...</p>
      </div>
    </div>
  `,
  styles: [`
    .score-bar-container {
      width: 80px;
      height: 6px;
      background: var(--neutral-200);
      border-radius: 3px;
      margin-bottom: 2px;
    }
    .score-bar {
      height: 100%;
      border-radius: 3px;
      transition: width 0.5s ease;
    }
  `],
})
export class PortfolioComponent implements OnInit {
  useCases: any[] = [];
  matrixData: any = null;
  selectedUseCase: any = null;
  error = false;

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.http.get<any[]>('http://localhost:3000/api/use-cases').subscribe({
      next: (data) => {
        this.useCases = data;
        if (data.length > 0) this.selectedUseCase = data[0];
      },
      error: () => { this.error = true; },
    });

    this.http.get<any>('http://localhost:3000/api/use-cases/matrix').subscribe({
      next: (data) => { this.matrixData = data; },
    });
  }

  getScoreColor(score: number): string {
    if (score >= 75) return 'var(--success-400)';
    if (score >= 50) return 'var(--warn-400)';
    return 'var(--error-400)';
  }
}
