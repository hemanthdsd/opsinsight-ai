import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'ops-about',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="main-content-header">
      <h2 class="page-title">
        <span class="material-icons-outlined" style="vertical-align: middle; margin-right: 8px;">info</span>
        About OpsInsight AI
      </h2>
    </div>

    <div class="main-content-body fade-in">
      <!-- Disclaimer -->
      <div class="card" style="margin-bottom: 24px; border-color: var(--warn-400);">
        <div class="card-body" style="background: var(--warn-50); border-radius: var(--radius-lg);">
          <h3 style="color: var(--warn-700); margin-bottom: 8px;">
            <span class="material-icons-outlined" style="vertical-align: middle; margin-right: 8px;">warning</span>
            Important Disclaimer
          </h3>
          <p style="color: var(--warn-700);">
            Independent portfolio prototype. Not affiliated with, commissioned by, or endorsed by Stryker.
            Synthetic data only. Not for production or regulated decision-making.
          </p>
        </div>
      </div>

      <!-- Project Overview -->
      <div class="card" style="margin-bottom: 24px;">
        <div class="card-header"><h3>What is OpsInsight AI?</h3></div>
        <div class="card-body">
          <p>
            OpsInsight AI demonstrates the complete work of an AI Business Analyst in a regulated
            manufacturing environment: opportunity identification, process analysis, stakeholder alignment,
            requirements engineering, controlled agent design, data integration thinking, validation,
            governance, value measurement, adoption design, and clear executive communication.
          </p>
        </div>
      </div>

      <!-- Architecture -->
      <div class="card" style="margin-bottom: 24px;">
        <div class="card-header"><h3>Architecture</h3></div>
        <div class="card-body">
          <div style="background: var(--neutral-50); padding: 20px; border-radius: var(--radius-md); font-family: 'JetBrains Mono', monospace; font-size: 12px; line-height: 1.8;">
            <pre>┌─────────────────┐     ┌─────────────────┐     ┌──────────────────┐
│   Angular 18    │────▶│    NestJS API    │────▶│   PostgreSQL     │
│   Frontend      │     │                 │     │   + pgvector     │
│                 │     │  ┌───────────┐  │     └──────────────────┘
│  Dashboard      │     │  │ Analytics │  │
│  Deviation WB   │     │  │ (determ.) │  │     ┌──────────────────┐
│  Investigation  │     │  ├───────────┤  │────▶│  Gemini API      │
│  Review         │     │  │ AI Core   │  │     │  (or fallback)   │
│  Audit          │     │  │ Orchestr. │  │     └──────────────────┘
└─────────────────┘     └─────────────────┘</pre>
          </div>
        </div>
      </div>

      <!-- Responsible AI Controls -->
      <div class="card" style="margin-bottom: 24px;">
        <div class="card-header"><h3>Responsible AI Controls</h3></div>
        <div class="card-body">
          <ul style="padding-left: 20px; line-height: 2;">
            <li>All factual statements require evidence citations</li>
            <li>Hypotheses are visually distinct from facts</li>
            <li>Confidence is not presented as probability of root cause</li>
            <li>Data gaps are explicitly shown</li>
            <li>Prohibited decisions are clearly listed</li>
            <li>Similarity ≠ causality — clearly stated</li>
            <li>Historical CAPA actions are references, not automatic recommendations</li>
            <li>Human approval is mandatory before a brief becomes "reviewed"</li>
            <li>Model and prompt versions are recorded</li>
            <li>Every agent run is logged with tool calls and evidence</li>
          </ul>
        </div>
      </div>

      <!-- Limitations -->
      <div class="card" style="margin-bottom: 24px;">
        <div class="card-header"><h3>Known Limitations</h3></div>
        <div class="card-body">
          <ul style="padding-left: 20px; line-height: 2;">
            <li>All data is synthetic — analysis results demonstrate capability, not real findings</li>
            <li>Semantic similarity search uses simplified matching (pgvector not yet fully integrated)</li>
            <li>Authentication is simplified for the portfolio prototype</li>
            <li>Not validated for production use in regulated environments</li>
            <li>Business value estimates are fictional assumptions</li>
          </ul>
        </div>
      </div>

      <!-- Technology Stack -->
      <div class="card" style="margin-bottom: 24px;">
        <div class="card-header"><h3>Technology Stack</h3></div>
        <div class="card-body">
          <table class="data-table">
            <thead>
              <tr><th>Layer</th><th>Technology</th></tr>
            </thead>
            <tbody>
              <tr><td>Frontend</td><td>Angular 18, SCSS, Material Icons</td></tr>
              <tr><td>Backend</td><td>NestJS, TypeORM, PostgreSQL</td></tr>
              <tr><td>AI Provider</td><td>Gemini API (with deterministic fallback)</td></tr>
              <tr><td>Vector Search</td><td>pgvector</td></tr>
              <tr><td>Validation</td><td>Zod (AI outputs), class-validator (API)</td></tr>
              <tr><td>Testing</td><td>Jest (unit), Playwright (E2E)</td></tr>
              <tr><td>Infrastructure</td><td>Docker Compose</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Contact -->
      <div class="card">
        <div class="card-body" style="text-align: center; padding: 32px;">
          <p style="color: var(--text-secondary);">
            Repository: <a href="https://github.com/hemanthdavuloori/opsinsight-ai">GitHub</a><br>
            Name: Sai Durga Hemanth Davuloori<br>
            Contact: +353 892086682
          </p>
        </div>
      </div>
    </div>
  `,
})
export class AboutComponent {}
