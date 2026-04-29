import { Component, inject, signal, computed, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { AppStateService } from '../../services/app-state.service';
import { RegressionType } from '../../models/regression.models';

@Component({
  selector: 'app-regression-calculator',
  imports: [
    CommonModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatIconModule
  ],
  template: `
    <div class="calculator-card">
      <!-- Header -->
      <div class="calc-header">
        <div class="header-icon">
          <mat-icon>calculate</mat-icon>
        </div>
        <div>
          <h3 class="calc-title">Calculadora de Predicciones</h3>
          <p class="calc-subtitle">Evalúa la ecuación para nuevos valores de X</p>
        </div>
      </div>

      <!-- Controls -->
      <div class="controls-row">
        <mat-form-field appearance="outline" class="model-field">
          <mat-label>Modelo</mat-label>
          <mat-select [(ngModel)]="selectedType" aria-label="Seleccionar modelo de regresión">
            @for (res of state.results(); track res.type) {
              <mat-option [value]="res.type" [disabled]="!res.isValid">
                <span class="option-icon">{{ res.type === 'Lineal' ? '📈' : res.type === 'Exponencial' ? '🚀' : '⚡' }}</span>
                {{ res.type }}
              </mat-option>
            }
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline" class="x-field">
          <mat-label>Valor de X</mat-label>
          <input matInput type="number" [(ngModel)]="inputX" placeholder="Ej: 10" id="calc-x-input" aria-label="Valor de X para predicción">
          <mat-icon matPrefix class="prefix-icon">functions</mat-icon>
        </mat-form-field>
      </div>

      <!-- Result -->
      <div class="result-area" [class.active]="prediction() !== null" role="status" aria-live="polite">
        <div class="result-inner">
          <span class="result-label">Y predicho</span>
          <span class="result-value">
            {{ prediction() !== null ? (prediction() | number:'1.1-6') : '—' }}
          </span>
        </div>
        @if (activeResult()) {
          <div class="formula-tag">
            <mat-icon>code</mat-icon>
            <code>{{ activeResult()?.equation }}</code>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .calculator-card {
      background: white;
      border: 1px solid var(--border);
      border-radius: var(--radius);
      overflow: hidden;
    }

    /* Header */
    .calc-header {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 14px 20px;
      border-bottom: 1px solid var(--border);
    }

    .header-icon {
      width: 36px;
      height: 36px;
      border-radius: 9px;
      background: var(--accent-surface);
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--accent);
      flex-shrink: 0;
    }

    .header-icon mat-icon { font-size: 20px; width: 20px; height: 20px; }

    .calc-title {
      margin: 0;
      font-size: 0.9rem;
      font-weight: 600;
      color: var(--gray-900);
    }

    .calc-subtitle {
      margin: 2px 0 0;
      font-size: 0.72rem;
      color: var(--gray-400);
    }

    /* Controls */
    .controls-row {
      display: flex;
      gap: 12px;
      padding: 16px 20px 8px;
      align-items: flex-start;
    }

    .model-field { flex: 1; }
    .x-field { flex: 1; }

    .prefix-icon {
      font-size: 16px !important;
      width: 16px !important;
      height: 16px !important;
      color: var(--gray-400) !important;
      margin-right: 4px !important;
    }

    .option-icon { margin-right: 4px; }

    /* Result area */
    .result-area {
      margin: 8px 20px 16px;
      border: 2px dashed var(--gray-200);
      border-radius: var(--radius-sm);
      padding: 14px 18px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      transition: all 0.3s ease;
      background: var(--gray-50);
    }

    .result-area.active {
      border-style: solid;
      border-color: var(--accent);
      background: var(--accent-surface);
    }

    .result-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .result-label {
      font-size: 0.75rem;
      font-weight: 600;
      color: var(--gray-500);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .result-value {
      font-family: 'JetBrains Mono', monospace;
      font-size: 1.5rem;
      font-weight: 700;
      color: var(--gray-700);
      transition: color 0.3s;
    }

    .result-area.active .result-value { color: #0891b2; }

    .formula-tag {
      display: flex;
      align-items: center;
      gap: 6px;
      padding-top: 8px;
      border-top: 1px solid rgba(6,182,212,0.2);
    }

    .formula-tag mat-icon { font-size: 14px; width: 14px; height: 14px; color: var(--gray-400); }

    .formula-tag code {
      font-family: 'JetBrains Mono', monospace;
      font-size: 0.75rem;
      color: var(--gray-600);
    }

    @media (max-width: 500px) {
      .controls-row { flex-direction: column; gap: 0; }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RegressionCalculatorComponent {
  state = inject(AppStateService);

  selectedType = signal<RegressionType>(RegressionType.LINEAR);
  inputX = signal<number | null>(null);

  activeResult = computed(() => this.state.results().find(r => r.type === this.selectedType()) || null);

  prediction = computed(() => {
    const x = this.inputX();
    const result = this.activeResult();

    if (x === null || !result || !result.isValid) return null;

    const coef = result.coefficients;

    switch (result.type) {
      case RegressionType.LINEAR:
        return coef['b'] * x + coef['a'];
      case RegressionType.EXPONENTIAL:
        return coef['a'] * Math.exp(coef['b'] * x);
      case RegressionType.POTENTIAL:
        if (x <= 0) return null;
        return coef['a'] * Math.pow(x, coef['b']);
      default:
        return null;
    }
  });
}
