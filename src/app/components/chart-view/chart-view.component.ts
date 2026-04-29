import { Component, ElementRef, ViewChild, inject, effect, OnDestroy, AfterViewInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { AppStateService } from '../../services/app-state.service';
import { Chart, ChartConfiguration, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-chart-view',
  imports: [CommonModule, MatIconModule],
  template: `
    <div class="chart-card">
      <div class="chart-header">
        <div class="header-icon">
          <mat-icon>show_chart</mat-icon>
        </div>
        <div>
          <h3 class="chart-title">Visualización de Regresiones</h3>
          <p class="chart-subtitle">Datos reales vs curvas ajustadas</p>
        </div>
      </div>

      @if (state.dataPoints().length < 2) {
      <div class="chart-empty" role="status">
        <mat-icon>scatter_plot</mat-icon>
        <p>Agrega al menos 2 puntos para ver la gráfica.</p>
      </div>
      }@else {
      
      <div class="chart-container">
        <canvas #chartCanvas aria-label="Gráfica de regresiones" role="img"></canvas>
        </div>
      }
    </div>
  `,
  styles: [`
    .chart-card {
      background: white;
      border: 1px solid var(--border);
      border-radius: var(--radius);
      overflow: hidden;
    }

    .chart-header {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px 20px;
      border-bottom: 1px solid var(--border);
    }

    .header-icon {
      width: 36px;
      height: 36px;
      border-radius: 9px;
      background: linear-gradient(135deg, #f59e0b, #ef4444);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      flex-shrink: 0;
    }

    .header-icon mat-icon { font-size: 20px; width: 20px; height: 20px; }

    .chart-title { margin: 0; font-size: 0.9rem; font-weight: 600; color: var(--gray-900); }
    .chart-subtitle { margin: 2px 0 0; font-size: 0.72rem; color: var(--gray-400); }

    /* Empty state */
    .chart-empty {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 360px;
      gap: 10px;
      color: var(--gray-300);
    }

    .chart-empty mat-icon { font-size: 48px; width: 48px; height: 48px; }
    .chart-empty p { margin: 0; font-size: 0.85rem; color: var(--gray-400); }

    /* Chart */
    .chart-container {
      padding: 16px 20px 20px;
      position: relative;
      height: 380px;
    }

    canvas { width: 100% !important; height: 100% !important; }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ChartViewComponent implements OnDestroy, AfterViewInit {
  @ViewChild('chartCanvas') canvas!: ElementRef<HTMLCanvasElement>;
  state = inject(AppStateService);
  private chart: Chart | null = null;

  constructor() {
    effect(() => {
      if (this.state.dataPoints().length >= 2) {
        // Pequeño delay para asegurar que el canvas esté listo
        setTimeout(() => this.updateChart(), 0);
      }
    });
  }

  ngAfterViewInit() {
    setTimeout(() => this.updateChart(), 100);
  }

  ngOnDestroy() {
    this.chart?.destroy();
  }

  getChartImage(): string | null {
    return this.chart ? this.chart.toBase64Image('image/png', 1) : null;
  }

  private updateChart() {
    if (!this.canvas?.nativeElement) return;

    const dataPoints = [...this.state.dataPoints()].sort((a, b) => a.x - b.x);
    const results = this.state.results();

    this.chart?.destroy();

    const datasets: unknown[] = [
      {
        label: 'Datos Reales',
        data: dataPoints.map(p => ({ x: p.x, y: p.y })),
        type: 'scatter',
        backgroundColor: 'rgba(79,70,229,0.75)',
        borderColor: 'rgba(79,70,229,1)',
        pointRadius: 7,
        pointHoverRadius: 9,
        zIndex: 10
      }
    ];

    const colors: Record<string, string> = {
      'Lineal':       'rgba(239,68,68,1)',
      'Exponencial':  'rgba(16,185,129,1)',
      'Potencial':    'rgba(245,158,11,1)'
    };

    results.forEach(res => {
      if (res.isValid && res.predictions.length > 0) {
        const sorted = [...res.predictions].sort((a, b) => a.x - b.x);
        datasets.push({
          label: res.type,
          data: sorted.map(p => ({ x: p.x, y: p.y })),
          type: 'line',
          borderColor: colors[res.type] ?? '#999',
          borderWidth: 2.5,
          pointRadius: 0,
          fill: false,
          tension: 0.2
        });
      }
    });

    const config: ChartConfiguration = {
      type: 'scatter',
      data: { datasets: datasets as ChartConfiguration['data']['datasets'] },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 400 },
        scales: {
          x: {
            type: 'linear',
            position: 'bottom',
            title: { display: true, text: 'Eje X', color: '#6b7280', font: { size: 12 } },
            grid: { color: '#f3f4f6' },
            ticks: { color: '#9ca3af' }
          },
          y: {
            title: { display: true, text: 'Eje Y', color: '#6b7280', font: { size: 12 } },
            grid: { color: '#f3f4f6' },
            ticks: { color: '#9ca3af' }
          }
        },
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              usePointStyle: true,
              color: '#4b5563',
              font: { size: 12 },
              padding: 16
            }
          },
          tooltip: { mode: 'index', intersect: false }
        }
      }
    };

    this.chart = new Chart(this.canvas.nativeElement, config);
  }
}
