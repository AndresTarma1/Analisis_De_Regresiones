import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { AppStateService } from '../../services/app-state.service';

@Component({
  selector: 'app-results-panel',
  imports: [CommonModule, MatIconModule],
  template: `
    @if (state.results().length > 0) {
      <div class="results-header">
        <mat-icon class="section-icon">bar_chart</mat-icon>
        <span class="section-label">Todos los Modelos</span>
      </div>
      <div class="results-grid" role="list">
        @for (res of state.results(); track res.type) {
          <div
            class="result-card"
            [class.valid]="res.isValid"
            [class.invalid]="!res.isValid"
            [class.best]="res.type === state.bestModel()?.type"
            role="listitem"
          >
            @if (res.type === state.bestModel()?.type) {
              <div class="best-badge" aria-label="Mejor modelo">Mejor</div>
            }
            <div class="type-row">
              <mat-icon class="type-icon">
                {{ res.type === 'Lineal' ? 'show_chart' : res.type === 'Exponencial' ? 'trending_up' : 'ssid_chart' }}
              </mat-icon>
              <span class="type-name">{{ res.type }}</span>
            </div>

            @if (res.isValid) {
              <div class="r2-bar-wrap" aria-label="R² {{ (res.r2 * 100).toFixed(1) }}%">
                <div class="r2-bar">
                  <div class="r2-fill" [style.width.%]="res.r2 * 100"></div>
                </div>
                <span class="r2-label">{{ (res.r2 * 100).toFixed(1) }}%</span>
              </div>

              <code class="eq-code">{{ res.equation }}</code>

              <div class="metric-row">
                <div class="metric-item">
                  <span class="metric-key">R²</span>
                  <span class="metric-val">{{ res.r2.toFixed(4) }}</span>
                </div>
                <div class="metric-item">
                  <span class="metric-key">MSE</span>
                  <span class="metric-val">{{ res.mse.toFixed(4) }}</span>
                </div>
              </div>
            } @else {
              <p class="error-msg">
                <mat-icon>warning_amber</mat-icon>
                {{ res.message ?? 'Modelo no válido para estos datos.' }}
              </p>
            }
          </div>
        }
      </div>
    }
  `,
  styles: [`
    .results-header {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 0 4px 10px;
    }

    .section-icon { font-size: 18px; width: 18px; height: 18px; color: var(--gray-400); }
    .section-label { font-size: 0.75rem; font-weight: 600; color: var(--gray-500); text-transform: uppercase; letter-spacing: 0.05em; }

    /* Grid */
    .results-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 12px;
    }

    /* Card */
    .result-card {
      position: relative;
      background: white;
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      transition: box-shadow 0.2s, border-color 0.2s;
    }

    .result-card.best {
      border-color: var(--primary-light);
      box-shadow: 0 0 0 2px var(--primary-surface);
    }

    .result-card.invalid { opacity: 0.6; }

    /* Best badge */
    .best-badge {
      position: absolute;
      top: -1px;
      right: 10px;
      background: var(--primary);
      color: white;
      font-size: 0.6rem;
      font-weight: 700;
      text-transform: uppercase;
      padding: 2px 8px;
      border-radius: 0 0 6px 6px;
      letter-spacing: 0.05em;
    }

    /* Type row */
    .type-row { display: flex; align-items: center; gap: 7px; }

    .type-icon { font-size: 16px; width: 16px; height: 16px; color: var(--primary); }

    .type-name {
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--gray-700);
    }

    /* R² bar */
    .r2-bar-wrap { display: flex; align-items: center; gap: 8px; }

    .r2-bar {
      flex: 1;
      height: 6px;
      background: var(--gray-100);
      border-radius: 3px;
      overflow: hidden;
    }

    .r2-fill {
      height: 100%;
      background: linear-gradient(90deg, var(--primary-light), var(--primary));
      border-radius: 3px;
      transition: width 0.5s ease;
    }

    .r2-label {
      font-size: 0.7rem;
      font-weight: 700;
      color: var(--primary);
      white-space: nowrap;
    }

    /* Equation */
    .eq-code {
      font-family: 'JetBrains Mono', monospace;
      font-size: 0.7rem;
      color: var(--primary-dark);
      background: var(--primary-surface);
      padding: 5px 8px;
      border-radius: 6px;
      word-break: break-all;
      line-height: 1.5;
    }

    /* Metrics */
    .metric-row {
      display: flex;
      gap: 8px;
    }

    .metric-item {
      flex: 1;
      background: var(--gray-50);
      border-radius: 6px;
      padding: 6px 8px;
      display: flex;
      flex-direction: column;
      gap: 1px;
    }

    .metric-key { font-size: 0.65rem; color: var(--gray-400); font-weight: 600; text-transform: uppercase; letter-spacing: 0.04em; }
    .metric-val { font-family: 'JetBrains Mono', monospace; font-size: 0.8rem; font-weight: 600; color: var(--gray-700); }

    /* Error */
    .error-msg {
      display: flex;
      align-items: center;
      gap: 6px;
      color: var(--danger);
      font-size: 0.78rem;
      background: var(--danger-surface);
      padding: 8px 10px;
      border-radius: 6px;
      margin: 0;
    }

    .error-msg mat-icon { font-size: 15px; width: 15px; height: 15px; flex-shrink: 0; }

    @media (max-width: 700px) {
      .results-grid { grid-template-columns: 1fr; }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ResultsPanelComponent {
  state = inject(AppStateService);
}
