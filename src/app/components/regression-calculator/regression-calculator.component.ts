import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { AppStateService } from '../../services/app-state.service';
import { RegressionType } from '../../models/regression.models';

@Component({
  selector: 'app-regression-calculator',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule, 
    MatCardModule, 
    MatFormFieldModule, 
    MatInputModule, 
    MatSelectModule,
    MatIconModule
  ],
  template: `
    <mat-card class="calculator-card">
      <mat-card-header>
        <mat-card-title>Calculadora de Predicciones</mat-card-title>
        <mat-card-subtitle>Prueba la ecuación con nuevos valores de X</mat-card-subtitle>
      </mat-card-header>
      <mat-card-content>
        <div class="calc-container">
          <mat-form-field appearance="outline">
            <mat-label>Seleccionar Modelo</mat-label>
            <mat-select [(ngModel)]="selectedType">
              @for (res of state.results(); track res.type) {
                <mat-option [value]="res.type" [disabled]="!res.isValid">
                  {{ res.type }}
                </mat-option>
              }
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Ingresa X</mat-label>
            <input matInput type="number" [(ngModel)]="inputX" placeholder="Ej: 10">
            <span matPrefix><mat-icon>functions</mat-icon></span>
          </mat-form-field>

          <div class="result-box" [class.has-result]="prediction() !== null">
            <p class="label">Resultado Predicho (Y)</p>
            <p class="value">{{ prediction() !== null ? (prediction() | number:'1.1-4') : '--' }}</p>
          </div>
        </div>

        @if (activeResult()) {
          <div class="formula-display">
            <strong>Fórmula aplicada:</strong>
            <code>{{ activeResult()?.equation }}</code>
          </div>
        }
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .calculator-card { margin-top: 20px; border-left: 4px solid #4caf50; }
    .calc-container { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 15px; align-items: start; margin-top: 15px; }
    .result-box { background: #f5f5f5; padding: 10px; border-radius: 8px; text-align: center; border: 1px dashed #ccc; transition: all 0.3s; }
    .result-box.has-result { background: #e8f5e9; border-style: solid; border-color: #4caf50; }
    .result-box .label { margin: 0; font-size: 0.8rem; color: #666; }
    .result-box .value { margin: 5px 0 0 0; font-size: 1.5rem; font-weight: bold; color: #2e7d32; }
    .formula-display { margin-top: 15px; padding: 10px; background: #fffde7; border-radius: 4px; border: 1px solid #fff59d; }
    code { font-size: 1.1rem; margin-left: 10px; color: #d32f2f; }
    @media (max-width: 600px) { .calc-container { grid-template-columns: 1fr; } }
  `]
})
export class RegressionCalculatorComponent {
  state = inject(AppStateService);
  
  selectedType = signal<RegressionType>(RegressionType.LINEAR);
  inputX = signal<number | null>(null);

  activeResult = computed(() => {
    return this.state.results().find(r => r.type === this.selectedType()) || null;
  });

  prediction = computed(() => {
    const x = this.inputX();
    const result = this.activeResult();
    
    if (x === null || !result || !result.isValid) return null;

    const coef = result.coefficients;
    
    switch (result.type) {
      case RegressionType.LINEAR:
        return coef['m'] * x + coef['b'];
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
