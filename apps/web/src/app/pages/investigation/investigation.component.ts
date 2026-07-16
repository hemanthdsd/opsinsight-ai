import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'ops-investigation',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="main-content-header">
      <h2 class="page-title">
        <a routerLink="/deviations" style="color: var(--text-secondary);">
          <span class="material-icons-outlined" style="vertical-align: middle;">arrow_back</span>
        </a>
        <span style="margin-left: 12px;">Investigation Brief</span>
      </h2>
      <div class="header-actions" *ngIf="analysis && analysis.status === 'COMPLETED'">
        <button class="btn btn-success" (click)="submitReview('APPROVED')" id="approve-btn">
          <span class="material-icons-outlined">check_circle</span> Approve
        </button>
        <button class="btn btn-danger" (click)="submitReview('REJECTED')" id="reject-btn">
          <span class="material-icons-outlined">cancel</span> Reject
        </button>
        <button class="btn btn-secondary" (click)="submitReview('REVISION_REQUESTED')" id="revision-btn">
          <span class="material-icons-outlined">edit_note</span> Request Revision
        </button>
      </div>
    </div>

    <div class="main-content-body fade-in" *ngIf="analysis && brief">
      <!-- Brief Header -->
      <div class="card" style="margin-bottom: 24px;">
        <div class="card-body" style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 16px;">
          <div>
            <h3 style="margin-bottom: 8px;">{{ brief.question }}</h3>
            <div style="display: flex; gap: 12px; flex-wrap: wrap;">
              <span class="status-badge" [class.approved]="analysis.status === 'REVIEWED'" [class.investigating]="analysis.status === 'COMPLETED'">
                {{ analysis.status }}
              </span>
              <span class="status-badge demo" *ngIf="analysis.isDemoFallback">Demo Fallback</span>
              <span style="color: var(--text-secondary); font-size: 12px;">
                Model: {{ analysis.modelName }} · Prompt: {{ analysis.promptVersion }} · {{ analysis.latencyMs }}ms
              </span>
            </div>
          </div>
          <div class="kpi-card" style="min-width: 140px;">
            <span class="kpi-label">Confidence</span>
            <span class="kpi-value" style="font-size: 24px;" [style.color]="brief.confidence > 0.7 ? 'var(--success-500)' : brief.confidence > 0.5 ? 'var(--warn-500)' : 'var(--error-500)'">
              {{ (brief.confidence * 100) | number:'1.0-0' }}%
            </span>
            <span class="kpi-change neutral" style="font-size: 10px;">Not calibrated probability</span>
          </div>
        </div>
      </div>

      <!-- Issue Summary -->
      <div class="card" style="margin-bottom: 24px;">
        <div class="card-header"><h3>Issue Summary</h3></div>
        <div class="card-body">
          <p>{{ brief.issueSummary }}</p>
          <p style="margin-top: 12px; color: var(--text-secondary);">{{ brief.timeline }}</p>
          <div style="display: flex; gap: 16px; margin-top: 16px; flex-wrap: wrap;">
            <span class="evidence-tag">{{ brief.affectedRecords?.productionRunCount }} runs</span>
            <span class="evidence-tag">{{ brief.affectedRecords?.qualityTestCount }} tests</span>
            <span class="evidence-tag">{{ brief.affectedRecords?.workOrderCount }} work orders</span>
          </div>
        </div>
      </div>

      <!-- Contributing Factors (Ranked) -->
      <div class="card" style="margin-bottom: 24px;">
        <div class="card-header">
          <h3>
            <span class="material-icons-outlined" style="vertical-align: middle; margin-right: 8px;">analytics</span>
            Contributing Factors (Ranked)
          </h3>
        </div>
        <div class="card-body">
          <div *ngFor="let factor of brief.contributingFactors; let i = index"
               style="padding: 16px; border: 1px solid var(--border-color); border-radius: var(--radius-md); margin-bottom: 12px;"
               [style.border-left]="factor.strength === 'STRONG' ? '4px solid var(--error-500)' : factor.strength === 'MODERATE' ? '4px solid var(--warn-400)' : '4px solid var(--neutral-400)'">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
              <strong>{{ i + 1 }}. {{ factor.factor }}</strong>
              <span class="status-badge"
                [class.critical]="factor.strength === 'STRONG'"
                [class.major]="factor.strength === 'MODERATE'"
                [class.minor]="factor.strength === 'WEAK'">
                {{ factor.strength }}
              </span>
            </div>
            <p style="color: var(--text-secondary); font-size: 13px;">{{ factor.explanation }}</p>
            <div style="margin-top: 8px;" *ngIf="factor.evidenceIds?.length > 0">
              <span *ngFor="let evId of factor.evidenceIds" class="evidence-tag" style="margin-right: 4px;">
                {{ evId }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Facts vs Hypotheses -->
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 24px;">
        <!-- Facts -->
        <div class="card">
          <div class="card-header">
            <h3>
              <span class="material-icons-outlined" style="vertical-align: middle; margin-right: 8px; color: var(--success-500);">verified</span>
              Facts (Evidence-Based)
            </h3>
          </div>
          <div class="card-body">
            <div *ngFor="let fact of brief.facts" class="fact-item">
              <div class="fact-label">Verified Fact</div>
              <p>{{ fact.statement }}</p>
              <div style="margin-top: 8px;">
                <span *ngFor="let evId of fact.evidenceIds" class="evidence-tag" style="margin-right: 4px;">
                  {{ evId }}
                </span>
              </div>
            </div>
            <p *ngIf="!brief.facts?.length" style="color: var(--text-secondary);">No facts established</p>
          </div>
        </div>

        <!-- Hypotheses -->
        <div class="card">
          <div class="card-header">
            <h3>
              <span class="material-icons-outlined" style="vertical-align: middle; margin-right: 8px; color: var(--warn-400);">psychology</span>
              Hypotheses (Require Verification)
            </h3>
          </div>
          <div class="card-body">
            <div *ngFor="let hyp of brief.hypotheses" class="hypothesis-item">
              <div class="hypothesis-label">
                Hypothesis · Confidence: {{ (hyp.confidence * 100) | number:'1.0-0' }}%
              </div>
              <p>{{ hyp.statement }}</p>
            </div>
            <p *ngIf="!brief.hypotheses?.length" style="color: var(--text-secondary);">No hypotheses generated</p>
          </div>
        </div>
      </div>

      <!-- Similar Cases -->
      <div class="card" style="margin-bottom: 24px;" *ngIf="brief.similarCases?.length > 0">
        <div class="card-header">
          <h3>
            <span class="material-icons-outlined" style="vertical-align: middle; margin-right: 8px;">content_copy</span>
            Similar Historical Cases
          </h3>
          <span style="font-size: 11px; color: var(--warn-500);">Reference only — do not automatically apply corrective actions</span>
        </div>
        <div class="card-body" style="padding: 0;">
          <table class="data-table">
            <thead>
              <tr>
                <th>Deviation</th>
                <th>Similarity</th>
                <th>Relevance</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let sc of brief.similarCases">
                <td>
                  <span class="evidence-tag">{{ sc.deviationNumber || sc.deviationId?.substring(0, 8) }}</span>
                </td>
                <td>{{ (sc.similarity * 100) | number:'1.0-0' }}%</td>
                <td style="color: var(--text-secondary);">{{ sc.relevanceReason }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Recommended Actions & Prohibited Decisions -->
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 24px;">
        <div class="card">
          <div class="card-header">
            <h3>
              <span class="material-icons-outlined" style="vertical-align: middle; margin-right: 8px; color: var(--primary-500);">checklist</span>
              Recommended Investigation Actions
            </h3>
          </div>
          <div class="card-body">
            <ol style="padding-left: 20px;">
              <li *ngFor="let action of brief.recommendedInvestigationActions" style="padding: 6px 0; color: var(--text-primary);">
                {{ action }}
              </li>
            </ol>
          </div>
        </div>

        <div class="card" style="border-color: var(--error-400);">
          <div class="card-header" style="background: var(--error-50);">
            <h3 style="color: var(--error-700);">
              <span class="material-icons-outlined" style="vertical-align: middle; margin-right: 8px;">block</span>
              Prohibited Decisions
            </h3>
          </div>
          <div class="card-body">
            <ul style="padding-left: 20px;">
              <li *ngFor="let prohibited of brief.prohibitedDecisions" style="padding: 6px 0; color: var(--error-700);">
                {{ prohibited }}
              </li>
            </ul>
          </div>
        </div>
      </div>

      <!-- Data Gaps & Limitations -->
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 24px;">
        <div class="card">
          <div class="card-header"><h3>Data Gaps</h3></div>
          <div class="card-body">
            <ul style="padding-left: 20px;">
              <li *ngFor="let gap of brief.dataGaps" style="padding: 4px 0; color: var(--text-secondary);">{{ gap }}</li>
            </ul>
          </div>
        </div>
        <div class="card">
          <div class="card-header"><h3>Limitations</h3></div>
          <div class="card-body">
            <ul style="padding-left: 20px;">
              <li *ngFor="let lim of brief.limitations" style="padding: 4px 0; color: var(--text-secondary);">{{ lim }}</li>
            </ul>
          </div>
        </div>
      </div>

      <!-- Tool Calls Log -->
      <div class="card" style="margin-bottom: 24px;" *ngIf="analysis.toolCalls?.length > 0">
        <div class="card-header">
          <h3>
            <span class="material-icons-outlined" style="vertical-align: middle; margin-right: 8px;">build</span>
            Tool Calls Log
          </h3>
          <span style="font-size: 12px; color: var(--text-secondary);">{{ analysis.toolCalls.length }} tools executed</span>
        </div>
        <div class="card-body" style="padding: 0;">
          <table class="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Tool</th>
                <th>Duration</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let tc of analysis.toolCalls">
                <td>{{ tc.sequence }}</td>
                <td><code style="font-size: 12px; background: var(--neutral-100); padding: 2px 6px; border-radius: 3px;">{{ tc.toolName }}</code></td>
                <td>{{ tc.durationMs }}ms</td>
                <td><span class="status-badge approved">{{ tc.status }}</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Review Status -->
      <div class="card" *ngIf="reviewSubmitted" style="border-color: var(--success-400);">
        <div class="card-body" style="text-align: center; padding: 24px;">
          <span class="material-icons-outlined" style="font-size: 48px; color: var(--success-500);">task_alt</span>
          <h3 style="margin-top: 12px;">Review Submitted</h3>
          <p style="color: var(--text-secondary);">{{ reviewMessage }}</p>
        </div>
      </div>
    </div>

    <!-- Loading -->
    <div *ngIf="!analysis" class="main-content-body" style="text-align: center; padding: 80px 0;">
      <span class="material-icons-outlined" style="font-size: 48px; color: var(--neutral-400); animation: pulse 1.5s infinite;">hourglass_top</span>
      <p style="margin-top: 16px; color: var(--text-secondary);">Loading investigation brief...</p>
    </div>
  `,
})
export class InvestigationComponent implements OnInit {
  analysis: any = null;
  brief: any = null;
  reviewSubmitted = false;
  reviewMessage = '';

  constructor(
    private api: ApiService,
    private route: ActivatedRoute,
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.api.getInvestigation(id).subscribe({
        next: (data) => {
          this.analysis = data;
          this.brief = data.brief;
        },
        error: (err) => console.error('Failed to load investigation:', err),
      });
    }
  }

  submitReview(action: string): void {
    if (!this.analysis) return;

    const reason = action === 'APPROVED'
      ? 'Investigation findings are consistent with available evidence.'
      : action === 'REJECTED'
        ? 'Investigation requires additional evidence or corrections.'
        : 'Please clarify the confidence assessment and provide additional supporting data.';

    this.api.submitReview(this.analysis.id, action, 'Quality Engineer', reason).subscribe({
      next: () => {
        this.reviewSubmitted = true;
        this.reviewMessage = `Review ${action.toLowerCase().replace('_', ' ')} successfully recorded in audit trail.`;
        this.analysis.status = action === 'APPROVED' ? 'REVIEWED' : this.analysis.status;
      },
      error: (err) => console.error('Review submission failed:', err),
    });
  }
}
