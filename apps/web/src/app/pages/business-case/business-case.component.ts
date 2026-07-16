import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'ops-business-case',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="main-content-header">
      <h2 class="page-title">
        <span class="material-icons-outlined" style="vertical-align: middle; margin-right: 8px;">calculate</span>
        Business Case Calculator
      </h2>
    </div>

    <div class="main-content-body fade-in">
      <!-- Disclaimer -->
      <div class="card" style="margin-bottom: 24px; border-color: var(--warn-400);">
        <div class="card-body" style="background: var(--warn-50); border-radius: var(--radius-lg); padding: 12px 20px;">
          <strong style="color: var(--warn-700);">⚠️ All numbers are fictional assumptions.</strong>
          <span style="color: var(--warn-700);"> Adjust inputs below. Not for production financial planning.</span>
        </div>
      </div>

      <!-- Input Controls -->
      <div class="card" style="margin-bottom: 24px;">
        <div class="card-header"><h3>Adjustable Inputs</h3></div>
        <div class="card-body">
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px;">
            <div class="input-group">
              <label for="deviations-per-year">Deviations per Year</label>
              <input id="deviations-per-year" type="number" [(ngModel)]="inputs.deviationsPerYear" (change)="recalculate()"
                     style="width: 100%; padding: 8px 12px; border: 1px solid var(--border-color); border-radius: var(--radius-md); font-family: inherit;">
            </div>
            <div class="input-group">
              <label for="avg-hours">Avg Investigation Hours</label>
              <input id="avg-hours" type="number" [(ngModel)]="inputs.avgInvestigationHours" (change)="recalculate()"
                     style="width: 100%; padding: 8px 12px; border: 1px solid var(--border-color); border-radius: var(--radius-md); font-family: inherit;">
            </div>
            <div class="input-group">
              <label for="hourly-cost">Hourly Engineer Cost (€)</label>
              <input id="hourly-cost" type="number" [(ngModel)]="inputs.hourlyEngineerCost" (change)="recalculate()"
                     style="width: 100%; padding: 8px 12px; border: 1px solid var(--border-color); border-radius: var(--radius-md); font-family: inherit;">
            </div>
            <div class="input-group">
              <label for="inv-reduction">Investigation Time Reduction</label>
              <div style="display: flex; align-items: center; gap: 8px;">
                <input id="inv-reduction" type="range" min="0" max="0.6" step="0.05" [(ngModel)]="inputs.investigationTimeReduction" (input)="recalculate()"
                       style="flex: 1;">
                <span style="font-weight: 700; min-width: 40px;">{{ (inputs.investigationTimeReduction * 100) | number:'1.0-0' }}%</span>
              </div>
            </div>
            <div class="input-group">
              <label for="rework-reduction">Rework Reduction</label>
              <div style="display: flex; align-items: center; gap: 8px;">
                <input id="rework-reduction" type="range" min="0" max="0.4" step="0.05" [(ngModel)]="inputs.reworkReduction" (input)="recalculate()"
                       style="flex: 1;">
                <span style="font-weight: 700; min-width: 40px;">{{ (inputs.reworkReduction * 100) | number:'1.0-0' }}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Results -->
      <div *ngIf="result">
        <!-- Summary Cards -->
        <div class="kpi-grid" style="margin-bottom: 24px;">
          <div class="kpi-card highlight">
            <span class="kpi-label">Annual Savings</span>
            <span class="kpi-value" style="color: var(--success-500);">€{{ result.savings.totalAnnualSavings | number:'1.0-0' }}</span>
            <span class="kpi-change positive">Fictional estimate</span>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">Payback Period</span>
            <span class="kpi-value">{{ result.savings.paybackMonths }}m</span>
            <span class="kpi-change neutral">Months</span>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">3-Year ROI</span>
            <span class="kpi-value" [style.color]="result.savings.threeYearROI > 0 ? 'var(--success-500)' : 'var(--error-500)'">
              {{ result.savings.threeYearROI }}%
            </span>
            <span class="kpi-change neutral">Return on Investment</span>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">Net First Year</span>
            <span class="kpi-value" [style.color]="result.savings.netFirstYearBenefit > 0 ? 'var(--success-500)' : 'var(--error-500)'">
              €{{ result.savings.netFirstYearBenefit | number:'1.0-0' }}
            </span>
            <span class="kpi-change neutral">After implementation cost</span>
          </div>
        </div>

        <!-- Detailed Breakdown -->
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 24px;">
          <div class="card">
            <div class="card-header"><h3>Current State Cost</h3></div>
            <div class="card-body">
              <div class="cost-row">
                <span>Investigation Cost</span>
                <span style="font-weight: 700;">€{{ result.currentState.totalInvestigationCost | number:'1.0-0' }}</span>
              </div>
              <div class="cost-row">
                <span>Rework Cost</span>
                <span style="font-weight: 700;">€{{ result.currentState.totalReworkCost | number:'1.0-0' }}</span>
              </div>
              <div class="cost-row total">
                <span>Total Annual Cost</span>
                <span style="font-weight: 700; font-size: 18px;">€{{ result.currentState.totalAnnualCost | number:'1.0-0' }}</span>
              </div>
            </div>
          </div>

          <div class="card" style="border-color: var(--success-400);">
            <div class="card-header" style="background: #e8f5e9;"><h3>Projected State Cost</h3></div>
            <div class="card-body">
              <div class="cost-row">
                <span>Investigation Cost</span>
                <span style="font-weight: 700;">€{{ result.projectedState.totalInvestigationCost | number:'1.0-0' }}</span>
              </div>
              <div class="cost-row">
                <span>Rework Cost</span>
                <span style="font-weight: 700;">€{{ result.projectedState.totalReworkCost | number:'1.0-0' }}</span>
              </div>
              <div class="cost-row total">
                <span>Total Annual Cost</span>
                <span style="font-weight: 700; font-size: 18px; color: var(--success-500);">€{{ result.projectedState.totalAnnualCost | number:'1.0-0' }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Assumptions -->
        <div class="card">
          <div class="card-header"><h3>Assumptions (All Fictional)</h3></div>
          <div class="card-body">
            <ul style="padding-left: 20px;">
              <li *ngFor="let a of result.assumptions" style="padding: 4px 0; color: var(--text-secondary);">
                {{ a }}
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .input-group {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .input-group label {
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: var(--text-secondary);
    }
    .cost-row {
      display: flex;
      justify-content: space-between;
      padding: 10px 0;
      border-bottom: 1px solid var(--border-color);
    }
    .cost-row.total {
      border-bottom: none;
      padding-top: 16px;
      border-top: 2px solid var(--border-color);
      margin-top: 4px;
    }
  `],
})
export class BusinessCaseComponent implements OnInit {
  inputs = {
    deviationsPerYear: 200,
    avgInvestigationHours: 12,
    hourlyEngineerCost: 150,
    investigationTimeReduction: 0.30,
    reworkReduction: 0.15,
  };
  result: any = null;

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.recalculate();
  }

  recalculate(): void {
    const params = new URLSearchParams({
      deviationsPerYear: String(this.inputs.deviationsPerYear),
      avgInvestigationHours: String(this.inputs.avgInvestigationHours),
      hourlyEngineerCost: String(this.inputs.hourlyEngineerCost),
      investigationTimeReduction: String(this.inputs.investigationTimeReduction),
      reworkReduction: String(this.inputs.reworkReduction),
    });
    this.http.get(`http://localhost:3000/api/business-case?${params.toString()}`).subscribe({
      next: (data) => { this.result = data; },
    });
  }
}
