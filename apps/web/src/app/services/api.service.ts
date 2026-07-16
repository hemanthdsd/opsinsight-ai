import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly baseUrl = 'http://localhost:3000/api';

  constructor(private http: HttpClient) {}

  // ─── Dashboard ────────────────────────────────────────────

  getKPISummary(filters: Record<string, string> = {}): Observable<any> {
    const params = new URLSearchParams(filters).toString();
    return this.http.get(`${this.baseUrl}/dashboard/kpi-summary?${params}`);
  }

  getYieldTrend(filters: Record<string, string> = {}): Observable<any[]> {
    const params = new URLSearchParams(filters).toString();
    return this.http.get<any[]>(`${this.baseUrl}/dashboard/yield-trend?${params}`);
  }

  getDefectPareto(filters: Record<string, string> = {}): Observable<any[]> {
    const params = new URLSearchParams(filters).toString();
    return this.http.get<any[]>(`${this.baseUrl}/dashboard/defect-pareto?${params}`);
  }

  // ─── Deviations ───────────────────────────────────────────

  getDeviations(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/deviations`);
  }

  getDeviation(id: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/deviations/${id}`);
  }

  // ─── Investigations ───────────────────────────────────────

  requestInvestigation(deviationId: string, question: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/investigations/request`, {
      deviationId,
      question,
      requestedBy: 'demo-user',
    });
  }

  getInvestigation(id: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/investigations/${id}`);
  }

  // ─── Reviews ──────────────────────────────────────────────

  submitReview(analysisRunId: string, action: string, reviewerName: string, reason: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/reviews`, {
      analysisRunId,
      action,
      reviewerName,
      reason,
    });
  }

  // ─── Audit ────────────────────────────────────────────────

  getRecentAuditEvents(limit: number = 50): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/audit/recent?limit=${limit}`);
  }

  getEntityAuditEvents(entityType: string, entityId: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/audit/${entityType}/${entityId}`);
  }

  // ─── Health ───────────────────────────────────────────────

  getHealth(): Observable<any> {
    return this.http.get(`${this.baseUrl}/health`);
  }
}
