import { Component, ElementRef, ViewChild, inject, effect, OnDestroy, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { AppStateService } from '../../services/app-state.service';
import { Chart, ChartConfiguration, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-chart-view',
  standalone: true,
  imports: [CommonModule, MatCardModule],
  template: `
    <mat-card class="chart-card">
      <mat-card-header>
        <mat-card-title>Visualización de Regresiones</mat-card-title>
      </mat-card-header>
      <mat-card-content>
        <div class="chart-container">
          <canvas #chartCanvas></canvas>
        </div>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .chart-card { margin-top: 20px; }
    .chart-container { position: relative; height: 400px; width: 100%; background: white; }
  `]
})
export class ChartViewComponent implements OnDestroy, AfterViewInit {
  @ViewChild('chartCanvas') canvas!: ElementRef<HTMLCanvasElement>;
  private state = inject(AppStateService);
  private chart: Chart | null = null;

  constructor() {
    // Escuchar cambios en los datos y resultados
    effect(() => {
      if (this.state.dataPoints().length >= 0) {
        this.updateChart();
      }
    });
  }

  ngAfterViewInit() {
    // Pequeño timeout para asegurar que el DOM está listo y el canvas tiene dimensiones
    setTimeout(() => this.updateChart(), 100);
  }

  ngOnDestroy() {
    if (this.chart) {
      this.chart.destroy();
    }
  }

  getChartImage(): string | null {
    return this.chart ? this.chart.toBase64Image('image/png', 1) : null;
  }

  private updateChart() {
    if (!this.canvas || !this.canvas.nativeElement) return;

    const dataPoints = [...this.state.dataPoints()].sort((a, b) => a.x - b.x);
    const results = this.state.results();

    if (this.chart) {
      this.chart.destroy();
    }

    const datasets: any[] = [
      {
        label: 'Datos Reales',
        data: dataPoints.map(p => ({ x: p.x, y: p.y })),
        type: 'scatter',
        backgroundColor: 'rgba(63, 81, 181, 0.7)',
        borderColor: 'rgba(63, 81, 181, 1)',
        pointRadius: 6,
        zIndex: 10
      }
    ];

    const colors = {
      'Lineal': 'rgba(244, 67, 54, 1)',
      'Exponencial': 'rgba(76, 175, 80, 1)',
      'Potencial': 'rgba(255, 152, 0, 1)'
    };

    results.forEach(res => {
      if (res.isValid && res.predictions.length > 0) {
        // Ordenar predicciones para que la línea no se cruce
        const sortedPredictions = [...res.predictions].sort((a, b) => a.x - b.x);
        
        datasets.push({
          label: res.type,
          data: sortedPredictions.map(p => ({ x: p.x, y: p.y })),
          type: 'line',
          borderColor: (colors as any)[res.type],
          borderWidth: 3,
          pointRadius: 0,
          fill: false,
          tension: 0.2 // Suavizado de curva
        });
      }
    });

    const config: ChartConfiguration = {
      type: 'scatter',
      data: { datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 500 },
        scales: {
          x: {
            type: 'linear',
            position: 'bottom',
            title: { display: true, text: 'Eje X' },
            beginAtZero: false
          },
          y: {
            title: { display: true, text: 'Eje Y' },
            beginAtZero: false
          }
        },
        plugins: {
          legend: { position: 'top' },
          tooltip: {
            mode: 'index',
            intersect: false
          }
        }
      }
    };

    this.chart = new Chart(this.canvas.nativeElement, config);
  }
}
