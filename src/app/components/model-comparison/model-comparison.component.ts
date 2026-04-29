import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { AppStateService } from '../../services/app-state.service';

@Component({
  selector: 'app-model-comparison',
  imports: [CommonModule, MatIconModule, MatButtonModule, MatTooltipModule],
  template: `
    @if (state.bestModel()) {
      <div class="recommendation-card" role="region" aria-label="Modelo recomendado">
        <!-- Gradient header -->
        <div class="rec-header">
          <div class="rec-icon-wrap">
            <mat-icon>auto_awesome</mat-icon>
          </div>
          <div>
            <p class="rec-label">Modelo Recomendado</p>
            <h3 class="rec-title">Regresión {{ state.bestModel()?.type }}</h3>
          </div>
          <div
            class="r2-badge"
            [class.excellent]="state.bestModel()!.r2 > 0.9"
            [class.good]="state.bestModel()!.r2 > 0.7 && state.bestModel()!.r2 <= 0.9"
            [class.fair]="state.bestModel()!.r2 <= 0.7"
            matTooltip="Coeficiente de determinación"
          >
            R² = {{ (state.bestModel()!.r2 * 100).toFixed(1) }}%
          </div>
        </div>

        <!-- Metrics row -->
        <div class="metrics-row">
          <div class="metric">
            <span class="metric-label">Coeficiente R²</span>
            <span class="metric-value primary">{{ state.bestModel()?.r2?.toFixed(6) }}</span>
          </div>
          <div class="metric-divider" aria-hidden="true"></div>
          <div class="metric">
            <span class="metric-label">Error Cuadrático (MSE)</span>
            <span class="metric-value muted">{{ state.bestModel()?.mse?.toFixed(6) }}</span>
          </div>
        </div>

        <!-- Equation -->
        <div class="equation-row">
          <span class="eq-label">Ecuación:</span>
          <code class="eq-code">{{ state.bestModel()?.equation }}</code>
        </div>

        <!-- Quality badge -->
        <div
          class="quality-pill"
          [class.excellent]="state.bestModel()!.r2 > 0.9"
          [class.good]="state.bestModel()!.r2 > 0.7 && state.bestModel()!.r2 <= 0.9"
          [class.fair]="state.bestModel()!.r2 <= 0.7"
          role="status"
        >
          <mat-icon class="quality-icon">
            {{ state.bestModel()!.r2 > 0.9 ? 'verified' : state.bestModel()!.r2 > 0.7 ? 'thumb_up' : 'warning' }}
          </mat-icon>
          @if (state.bestModel()!.r2 > 0.9) {
            Ajuste Excelente — El modelo explica casi perfectamente la variabilidad de los datos.
          } @else if (state.bestModel()!.r2 > 0.7) {
            Ajuste Bueno — Existe una correlación fuerte entre las variables.
          } @else {
            Ajuste Moderado — Los datos presentan dispersión o requieren otro modelo.
          }
        </div>
      </div>
    }
  `,
  styles: [`
    .recommendation-card {
      background: white;
      border: 1px solid var(--border);
      border-radius: var(--radius);
      overflow: hidden;
    }

    /* Header */
    .rec-header {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px 20px;
      background: linear-gradient(135deg, var(--primary) 0%, #6366f1 100%);
      color: white;
    }

    .rec-icon-wrap {
      width: 36px;
      height: 36px;
      background: rgba(255,255,255,0.2);
      border-radius: 9px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .rec-icon-wrap mat-icon { font-size: 20px; width: 20px; height: 20px; }

    .rec-label {
      margin: 0;
      font-size: 0.7rem;
      opacity: 0.8;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      font-weight: 500;
    }

    .rec-title {
      margin: 2px 0 0;
      font-size: 1rem;
      font-weight: 700;
      line-height: 1.2;
    }

    .r2-badge {
      margin-left: auto;
      padding: 4px 12px;
      border-radius: 99px;
      font-size: 0.8rem;
      font-weight: 700;
      background: rgba(255,255,255,0.25);
      color: white;
      white-space: nowrap;
      flex-shrink: 0;
    }

    /* Metrics row */
    .metrics-row {
      display: flex;
      align-items: center;
      padding: 14px 20px;
      gap: 0;
      border-bottom: 1px solid var(--border);
    }

    .metric { flex: 1; display: flex; flex-direction: column; gap: 2px; }

    .metric-divider {
      width: 1px;
      height: 32px;
      background: var(--border);
      margin: 0 20px;
    }

    .metric-label {
      font-size: 0.7rem;
      color: var(--gray-400);
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }

    .metric-value {
      font-family: 'JetBrains Mono', monospace;
      font-size: 1rem;
      font-weight: 600;
    }

    .metric-value.primary { color: var(--primary); }
    .metric-value.muted { color: var(--gray-600); }

    /* Equation */
    .equation-row {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 20px;
      background: var(--gray-50);
      border-bottom: 1px solid var(--border);
    }

    .eq-label {
      font-size: 0.75rem;
      font-weight: 600;
      color: var(--gray-500);
      white-space: nowrap;
    }

    .eq-code {
      font-family: 'JetBrains Mono', monospace;
      font-size: 0.85rem;
      color: var(--primary-dark);
      font-weight: 500;
      overflow-x: auto;
    }

    /* Quality pill */
    .quality-pill {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      padding: 12px 20px;
      font-size: 0.8rem;
      font-weight: 500;
      line-height: 1.5;
    }

    .quality-pill.excellent { background: var(--success-surface); color: #065f46; }
    .quality-pill.good      { background: var(--warn-surface);    color: #92400e; }
    .quality-pill.fair      { background: var(--danger-surface);  color: #991b1b; }

    .quality-icon { font-size: 16px; width: 16px; height: 16px; flex-shrink: 0; margin-top: 2px; }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ModelComparisonComponent {
  state = inject(AppStateService);
}
