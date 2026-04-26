import { Component, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatTabsModule } from '@angular/material/tabs';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { DataInputComponent } from './components/data-input/data-input.component';
import { DataTableComponent } from './components/data-table/data-table.component';
import { ChartViewComponent } from './components/chart-view/chart-view.component';
import { ResultsPanelComponent } from './components/results-panel/results-panel.component';
import { ModelComparisonComponent } from './components/model-comparison/model-comparison.component';
import { RegressionCalculatorComponent } from './components/regression-calculator/regression-calculator.component';
import { MathProcedureComponent } from './components/math-procedure/math-procedure.component';
import { ReportService } from './services/report.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    MatToolbarModule,
    MatTabsModule,
    MatIconModule,
    MatButtonModule,
    DataInputComponent,
    DataTableComponent,
    ChartViewComponent,
    ResultsPanelComponent,
    ModelComparisonComponent,
    RegressionCalculatorComponent,
    MathProcedureComponent
  ],
  template: `
    <mat-toolbar class="app-toolbar">
      <div class="toolbar-title">
        <mat-icon>insights</mat-icon>
        <span>Análisis de Regresiones Matemáticas</span>
      </div>
      <button mat-flat-button (click)="generateReport()">
        <mat-icon>description</mat-icon>
        Generar Informe DOCX
      </button>
    </mat-toolbar>

    <div class="main-container">
      <mat-tab-group animationDuration="500ms" class="custom-tabs">
        
        <mat-tab>
          <ng-template mat-tab-label>
            <mat-icon>edit_note</mat-icon> Datos
          </ng-template>
          <div class="tab-content fade-in">
            <div class="data-grid">
              <div class="input-section">
                <app-data-input></app-data-input>
              </div>
              <div class="table-section">
                <app-data-table></app-data-table>
              </div>
            </div>
          </div>
        </mat-tab>

        <mat-tab>
          <ng-template mat-tab-label>
            <mat-icon>analytics</mat-icon> Análisis y Predicción
          </ng-template>
          <div class="tab-content fade-in">
            <div class="grid-layout">
              <div class="results-left">
                <app-model-comparison></app-model-comparison>
                <app-regression-calculator></app-regression-calculator>
              </div>
              <div class="results-right">
                <app-chart-view #chartView></app-chart-view>
                <app-results-panel></app-results-panel>
              </div>
            </div>
          </div>
        </mat-tab>

        <mat-tab>
          <ng-template mat-tab-label>
            <mat-icon>calculate</mat-icon> Procedimiento Matemático
          </ng-template>
          <div class="tab-content fade-in">
            <div class="procedure-container">
              <app-math-procedure></app-math-procedure>
            </div>
          </div>
        </mat-tab>

      </mat-tab-group>
    </div>
  `,
  styles: [`
    .app-toolbar { display: flex; justify-content: space-between; align-items: center; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); z-index: 10; position: relative;}
    .toolbar-title { display: flex; align-items: center; font-weight: 500; font-size: 1.2rem; }
    .main-container { padding: 30px; max-width: 1400px; margin: 0 auto; }
    .tab-content { padding: 25px 0; }
    .custom-tabs { border-radius: 8px; overflow: hidden; background: white; box-shadow: 0 10px 15px -3px rgba(0,0,0,0.05); }
    .grid-layout { display: grid; grid-template-columns: 1fr 1fr; gap: 25px; }
    .data-grid { display: grid; grid-template-columns: 1fr; gap: 25px; }
    .procedure-container { max-width: 1000px; margin: 0 auto; }
    mat-toolbar span { margin-left: 10px; }
    mat-icon { margin-right: 5px; }
    
    .fade-in { animation: fadeIn 0.4s ease-out; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }

    @media (max-width: 800px) {
      .grid-layout { grid-template-columns: 1fr; }
      .main-container { padding: 15px; }
    }
    @media (min-width: 1000px) {
      .data-grid { grid-template-columns: 1fr 2fr; }
    }
  `]
})
export class App {
  @ViewChild('chartView') chartView!: ChartViewComponent;
  private reportService = inject(ReportService);

  async generateReport() {
    const chartImage = this.chartView ? this.chartView.getChartImage() : null;
    await this.reportService.generateReport(chartImage);
  }
}
