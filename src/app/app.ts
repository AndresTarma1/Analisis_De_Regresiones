import { Component, ViewChild, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatTabsModule } from '@angular/material/tabs';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { DataInputComponent } from './components/data-input/data-input.component';
import { DataTableComponent } from './components/data-table/data-table.component';
import { ChartViewComponent } from './components/chart-view/chart-view.component';
import { ResultsPanelComponent } from './components/results-panel/results-panel.component';
import { ModelComparisonComponent } from './components/model-comparison/model-comparison.component';
import { RegressionCalculatorComponent } from './components/regression-calculator/regression-calculator.component';
import { MathProcedureComponent } from './components/math-procedure/math-procedure.component';
import { HistoryComponent } from './components/history/history.component';
import { ReportService } from './services/report.service';
import { AppStateService } from './services/app-state.service';

@Component({
  selector: 'app-root',
  imports: [
    CommonModule,
    MatToolbarModule,
    MatTabsModule,
    MatIconModule,
    MatButtonModule,
    MatTooltipModule,
    DataInputComponent,
    DataTableComponent,
    ChartViewComponent,
    ResultsPanelComponent,
    ModelComparisonComponent,
    RegressionCalculatorComponent,
    MathProcedureComponent,
    HistoryComponent
  ],
  template: `
    <!-- ===== HEADER ===== -->
    <header class="app-header">
      <div class="header-inner">
        <div class="header-brand">
          <div class="brand-icon">
            <mat-icon>insights</mat-icon>
          </div>
          <div class="brand-text">
            <span class="brand-title">Análisis de Regresiones</span>
            <span class="brand-subtitle">Herramienta estadística avanzada</span>
          </div>
        </div>

        <div class="header-stats" aria-label="Estadísticas rápidas">
          @if (state.dataPoints().length > 0) {
            <div class="stat-chip">
              <mat-icon>dataset</mat-icon>
              <span>{{ state.dataPoints().length }} puntos</span>
            </div>
          }
          @if (state.bestModel()) {
            <div class="stat-chip accent">
              <mat-icon>auto_awesome</mat-icon>
              <span>Mejor: {{ state.bestModel()?.type }} (R²={{ (state.bestModel()?.r2! * 100).toFixed(1) }}%)</span>
            </div>
          }
        </div>

        <button
          mat-flat-button
          class="report-btn"
          (click)="generateReport()"
          matTooltip="Descargar reporte en formato DOCX"
          aria-label="Generar informe DOCX"
        >
          <mat-icon>download</mat-icon>
          <span class="btn-label">Informe DOCX</span>
        </button>
      </div>
    </header>

    <!-- ===== MAIN LAYOUT ===== -->
    <main class="app-main" id="main-content">
      <mat-tab-group animationDuration="300ms" class="main-tabs" role="tablist">

        <!-- TAB: DATOS -->
        <mat-tab>
          <ng-template mat-tab-label>
            <mat-icon class="tab-icon">edit_note</mat-icon>
            <span>Datos</span>
            @if (state.dataPoints().length > 0) {
              <span class="tab-badge">{{ state.dataPoints().length }}</span>
            }
          </ng-template>
          <div class="tab-content fade-in">
            <div class="data-layout">
              <aside class="data-sidebar">
                <app-data-input />
              </aside>
              <section class="data-main" aria-label="Tabla de datos">
                <app-data-table />
              </section>
            </div>
          </div>
        </mat-tab>

        <!-- TAB: ANÁLISIS -->
        <mat-tab>
          <ng-template mat-tab-label>
            <mat-icon class="tab-icon">analytics</mat-icon>
            <span>Análisis</span>
          </ng-template>
          <div class="tab-content fade-in">
            <div class="analysis-layout">
              <section class="analysis-left" aria-label="Comparación de modelos y calculadora">
                <app-model-comparison />
                <app-regression-calculator />
                <app-results-panel />
              </section>
              <section class="analysis-right" aria-label="Gráfica de regresiones">
                <app-chart-view #chartView />
              </section>
            </div>
          </div>
        </mat-tab>

        <!-- TAB: PROCEDIMIENTO -->
        <mat-tab>
          <ng-template mat-tab-label>
            <mat-icon class="tab-icon">calculate</mat-icon>
            <span>Procedimiento</span>
          </ng-template>
          <div class="tab-content fade-in">
            <div class="centered-layout">
              <app-math-procedure />
            </div>
          </div>
        </mat-tab>

        <!-- TAB: HISTORIAL -->
        <mat-tab>
          <ng-template mat-tab-label>
            <mat-icon class="tab-icon">history</mat-icon>
            <span>Historial</span>
          </ng-template>
          <div class="tab-content fade-in">
            <div class="centered-layout">
              <app-history />
            </div>
          </div>
        </mat-tab>

      </mat-tab-group>
    </main>
  `,
  styles: [`
    /* ===== HEADER ===== */
    .app-header {
      position: sticky;
      top: 0;
      z-index: 100;
      background: white;
      border-bottom: 1px solid var(--border);
      box-shadow: var(--shadow-sm);
    }

    .header-inner {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 0 24px;
      height: 64px;
      max-width: 1600px;
      margin: 0 auto;
    }

    /* Brand */
    .header-brand {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-shrink: 0;
    }

    .brand-icon {
      width: 40px;
      height: 40px;
      border-radius: 10px;
      background: linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
    }

    .brand-icon mat-icon { font-size: 22px; width: 22px; height: 22px; }

    .brand-text { display: flex; flex-direction: column; }

    .brand-title {
      font-size: 0.95rem;
      font-weight: 700;
      color: var(--gray-900);
      line-height: 1.2;
    }

    .brand-subtitle {
      font-size: 0.7rem;
      color: var(--gray-400);
      line-height: 1;
    }

    /* Header stats */
    .header-stats {
      display: flex;
      align-items: center;
      gap: 8px;
      flex: 1;
      overflow: hidden;
    }

    .stat-chip {
      display: flex;
      align-items: center;
      gap: 5px;
      padding: 4px 12px;
      border-radius: 99px;
      background: var(--primary-surface);
      color: var(--primary-dark);
      font-size: 0.75rem;
      font-weight: 500;
      white-space: nowrap;
      animation: slideIn 0.3s ease;
    }

    .stat-chip.accent {
      background: var(--accent-surface);
      color: #0891b2;
    }

    .stat-chip mat-icon { font-size: 14px; width: 14px; height: 14px; }

    @keyframes slideIn {
      from { opacity: 0; transform: translateX(-8px); }
      to   { opacity: 1; transform: translateX(0); }
    }

    /* Report button */
    .report-btn {
      flex-shrink: 0;
      background: linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%) !important;
      color: white !important;
      border-radius: 10px !important;
      padding: 0 16px !important;
      height: 40px !important;
      font-size: 0.8rem !important;
      font-weight: 600 !important;
      gap: 6px !important;
      transition: opacity 0.2s !important;
    }

    .report-btn:hover { opacity: 0.9 !important; }
    .report-btn mat-icon { font-size: 18px; width: 18px; height: 18px; }

    /* ===== MAIN ===== */
    .app-main { min-height: calc(100vh - 64px); }

    ::ng-deep .main-tabs {
      min-height: calc(100vh - 64px);
      border-radius: 0 !important;
    }

    ::ng-deep .main-tabs .mat-mdc-tab-header {
      background: white !important;
      border-bottom: 1px solid var(--border) !important;
      padding: 0 24px !important;
    }

    ::ng-deep .main-tabs .mdc-tab {
      height: 52px !important;
      gap: 6px !important;
    }

    ::ng-deep .main-tabs .mat-mdc-tab-body-wrapper {
      background: var(--gray-50) !important;
    }

    /* Tab label content */
    .tab-icon { font-size: 18px !important; width: 18px !important; height: 18px !important; }
    .tab-badge {
      background: var(--primary);
      color: white;
      font-size: 0.65rem;
      font-weight: 700;
      padding: 2px 6px;
      border-radius: 99px;
      margin-left: 4px;
      line-height: 1.4;
    }

    /* ===== TAB CONTENT ===== */
    .tab-content {
      padding: 24px;
      max-width: 1600px;
      margin: 0 auto;
    }

    .fade-in { animation: fadeIn 0.3s ease-out; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }

    /* ===== DATOS LAYOUT ===== */
    .data-layout {
      display: grid;
      grid-template-columns: 320px 1fr;
      gap: 20px;
      align-items: start;
    }

    .data-sidebar { position: sticky; top: 88px; }

    /* ===== ANÁLISIS LAYOUT ===== */
    .analysis-layout {
      display: grid;
      grid-template-columns: 400px 1fr;
      gap: 20px;
      align-items: start;
    }

    .analysis-left { display: flex; flex-direction: column; gap: 16px; }

    /* ===== CENTERED LAYOUT ===== */
    .centered-layout { max-width: 1100px; margin: 0 auto; }

    /* ===== RESPONSIVE ===== */
    @media (max-width: 1100px) {
      .analysis-layout { grid-template-columns: 1fr; }
    }

    @media (max-width: 900px) {
      .data-layout { grid-template-columns: 1fr; }
      .data-sidebar { position: static; }
    }

    @media (max-width: 600px) {
      .tab-content { padding: 16px; }
      .header-inner { padding: 0 16px; gap: 10px; }
      .brand-subtitle, .header-stats { display: none; }
      .btn-label { display: none; }
      .report-btn { padding: 0 12px !important; min-width: unset !important; }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class App {
  @ViewChild('chartView') chartView!: ChartViewComponent;
  private reportService = inject(ReportService);
  state = inject(AppStateService);

  async generateReport() {
    const chartImage = this.chartView ? this.chartView.getChartImage() : null;
    await this.reportService.generateReport(chartImage);
  }
}
