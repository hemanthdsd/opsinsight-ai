import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'ops-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <!-- Disclaimer Banner -->
    <div class="disclaimer-banner" role="banner">
      ⚠️ Independent portfolio prototype. Not affiliated with, commissioned by, or endorsed by Stryker.
      Synthetic data only. Not for production or regulated decision-making.
    </div>

    <div class="app-layout">
      <!-- Sidebar Navigation -->
      <aside class="sidebar" role="navigation" aria-label="Main navigation">
        <div class="sidebar-header">
          <div class="logo">
            <div class="logo-icon">OI</div>
            <div class="logo-text">
              <h1>OpsInsight AI</h1>
              <span class="subtitle">Yield Intelligence</span>
            </div>
          </div>
        </div>

        <nav class="sidebar-nav">
          <div class="nav-section">
            <div class="nav-section-label">Analytics</div>
            <a class="nav-item" routerLink="/dashboard" routerLinkActive="active"
               id="nav-dashboard">
              <span class="nav-icon material-icons-outlined">dashboard</span>
              Executive Dashboard
            </a>
            <a class="nav-item" routerLink="/deviations" routerLinkActive="active"
               id="nav-deviations">
              <span class="nav-icon material-icons-outlined">warning_amber</span>
              Deviation Workbench
              <span class="badge">3</span>
            </a>
          </div>

          <div class="nav-section">
            <div class="nav-section-label">Governance</div>
            <a class="nav-item" routerLink="/audit" routerLinkActive="active"
               id="nav-audit">
              <span class="nav-icon material-icons-outlined">history</span>
              Audit Trail
            </a>
            <a class="nav-item" routerLink="/portfolio" routerLinkActive="active"
               id="nav-portfolio">
              <span class="nav-icon material-icons-outlined">grid_view</span>
              AI Portfolio
            </a>
          </div>

          <div class="nav-section">
            <div class="nav-section-label">Business</div>
            <a class="nav-item" routerLink="/business-case" routerLinkActive="active"
               id="nav-business-case">
              <span class="nav-icon material-icons-outlined">calculate</span>
              ROI Calculator
            </a>
          </div>

          <div class="nav-section">
            <div class="nav-section-label">Info</div>
            <a class="nav-item" routerLink="/about" routerLinkActive="active"
               id="nav-about">
              <span class="nav-icon material-icons-outlined">info</span>
              About This Project
            </a>
          </div>
        </nav>

        <div class="sidebar-footer">
          <div class="demo-badge">
            <span class="dot"></span>
            Demo Mode Active
          </div>
        </div>
      </aside>

      <!-- Main Content Area -->
      <main class="main-content">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styles: [`
    :host {
      display: flex;
      flex-direction: column;
      height: 100vh;
    }
  `],
})
export class AppComponent {
  title = 'OpsInsight AI';
}
