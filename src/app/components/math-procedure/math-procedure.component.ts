import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatTabsModule } from '@angular/material/tabs';
import { AppStateService } from '../../services/app-state.service';
import { StatisticsService } from '../../services/statistics.service';
import { RegressionType } from '../../models/regression.models';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-math-procedure',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatExpansionModule, MatTabsModule, MatIconModule],
  template: `
    @if (state.dataPoints().length >= 2) {
      <mat-card class="procedure-card mat-elevation-z4">
        <mat-card-header class="custom-header">
          <div mat-card-avatar class="header-icon">
            <mat-icon>functions</mat-icon>
          </div>
          <mat-card-title>Procedimiento Matemático Detallado</mat-card-title>
          <mat-card-subtitle>Desglose paso a paso de los coeficientes y métricas de error</mat-card-subtitle>
        </mat-card-header>
        
        <mat-card-content class="content-no-padding">
          <mat-tab-group animationDuration="400ms" color="primary" class="modern-tabs">
            <!-- LINEAL -->
            <mat-tab>
              <ng-template mat-tab-label><mat-icon class="tab-icon">show_chart</mat-icon> Lineal</ng-template>
              <div class="tab-content">
                <mat-expansion-panel [expanded]="true" class="custom-panel">
                  <mat-expansion-panel-header>
                    <mat-panel-title><mat-icon>calculate</mat-icon> Sumatorias (Originales)</mat-panel-title>
                  </mat-expansion-panel-header>
                  <div class="steps-grid">
                    <div class="step-item"><span>n:</span> <strong>{{ stepsLinear().n }}</strong></div>
                    <div class="step-item"><span>Σ X:</span> <strong>{{ stepsLinear().sumX | number:'1.1-4' }}</strong></div>
                    <div class="step-item"><span>Σ Y:</span> <strong>{{ stepsLinear().sumY | number:'1.1-4' }}</strong></div>
                    <div class="step-item"><span>Σ XY:</span> <strong>{{ stepsLinear().sumXY | number:'1.1-4' }}</strong></div>
                    <div class="step-item"><span>Σ X²:</span> <strong>{{ stepsLinear().sumX2 | number:'1.1-4' }}</strong></div>
                    <div class="step-item"><span>Σ Y²:</span> <strong>{{ stepsLinear().sumY2 | number:'1.1-4' }}</strong></div>
                    <div class="step-item"><span><span class="overline-var">X</span>:</span> <strong>{{ stepsLinear().meanX | number:'1.1-4' }}</strong></div>
                    <div class="step-item"><span><span class="overline-var">Y</span>:</span> <strong>{{ stepsLinear().meanY | number:'1.1-4' }}</strong></div>
                  </div>
                </mat-expansion-panel>

                <mat-expansion-panel [expanded]="true" class="custom-panel">
                  <mat-expansion-panel-header>
                    <mat-panel-title><mat-icon>functions</mat-icon> Cálculo de Coeficientes</mat-panel-title>
                  </mat-expansion-panel-header>
                  <div class="formulas">
                    @if (detailsLinear()) {
                      <div class="formula-block">
                        <p class="step-title">1. Calcular pendiente (b):</p>
                        <p class="formula-text">b = (nΣXY - ΣXΣY) / (nΣX² - (ΣX)²)</p>
                        <p class="substitution">{{ detailsLinear()?.bStr }}</p>
                      </div>
                      
                      <div class="formula-block">
                        <p class="step-title">2. Calcular intersección (a):</p>
                        <p class="formula-text">a = <span class="overline-var">Y</span> - b<span class="overline-var">X</span></p>
                        <p class="substitution">{{ detailsLinear()?.aStr }}</p>
                      </div>
                      
                      <div class="final-equation-box">
                        <mat-icon>stars</mat-icon>
                        <span><strong>Ecuación Final:</strong> Y = {{ detailsLinear()?.b | number:'1.0-4' }}X + {{ detailsLinear()?.a | number:'1.0-4' }}</span>
                      </div>
                    } @else {
                      <p class="error-msg"><mat-icon>error_outline</mat-icon> Faltan datos o división por cero.</p>
                    }
                  </div>
                </mat-expansion-panel>

                <mat-expansion-panel class="custom-panel">
                  <mat-expansion-panel-header>
                    <mat-panel-title><mat-icon>query_stats</mat-icon> Cálculo de Errores (Sxy, r, R²)</mat-panel-title>
                  </mat-expansion-panel-header>
                  <div class="formulas">
                    @if (pearsonLinear() && detailsLinear()) {
                      <div class="formula-block">
                        <p class="step-title">1. Error Estándar de la Estimación (Sxy):</p>
                        <p class="formula-text">Sxy = √[(ΣY² - aΣY - bΣXY) / (n - 2)]</p>
                        <p class="substitution">Sxy = √[({{ stepsLinear().sumY2 | number:'1.0-4' }} - ({{ detailsLinear()?.intercept | number:'1.0-4' }}) * {{ stepsLinear().sumY | number:'1.0-4' }} - ({{ detailsLinear()?.b | number:'1.0-4' }}) * {{ stepsLinear().sumXY | number:'1.0-4' }}) / ({{ stepsLinear().n }} - 2)] = {{ getSyx(stepsLinear(), detailsLinear()) | number:'1.0-4' }}</p>
                      </div>

                      <div class="formula-block">
                        <p class="step-title">2. Coeficiente de Correlación de Pearson (r):</p>
                        <p class="formula-text">r = (nΣXY - ΣXΣY) / √([nΣX² - (ΣX)²][nΣY² - (ΣY)²])</p>
                        <p class="substitution">r = ({{ stepsLinear().n }} * {{ stepsLinear().sumXY | number:'1.0-4' }} - {{ stepsLinear().sumX | number:'1.0-4' }} * {{ stepsLinear().sumY | number:'1.0-4' }}) / √([{{ stepsLinear().n }} * {{ stepsLinear().sumX2 | number:'1.0-4' }} - ({{ stepsLinear().sumX | number:'1.0-4' }})²][{{ stepsLinear().n }} * {{ stepsLinear().sumY2 | number:'1.0-4' }} - ({{ stepsLinear().sumY | number:'1.0-4' }})²]) = {{ pearsonLinear().r | number:'1.0-4' }}</p>
                      </div>

                      <div class="formula-block">
                        <p class="step-title">3. Coeficiente de Determinación (R²):</p>
                        <p class="formula-text">R² = r²</p>
                        <p class="substitution">R² = ({{ pearsonLinear().r | number:'1.0-4' }})² = {{ pearsonLinear().r2 | number:'1.0-4' }}</p>
                      </div>
                    } @else {
                      <p class="error-msg"><mat-icon>error_outline</mat-icon> Cálculos de error no disponibles.</p>
                    }
                  </div>
                </mat-expansion-panel>
              </div>
            </mat-tab>

            <!-- EXPONENCIAL -->
            <mat-tab>
              <ng-template mat-tab-label><mat-icon class="tab-icon">trending_up</mat-icon> Exponencial</ng-template>
              <div class="tab-content">
                <div class="transformation-note">
                  <mat-icon>transform</mat-icon>
                  <span>Transformación: <strong>X' = X</strong> y <strong>Y' = ln(Y)</strong></span>
                </div>
                
                <mat-expansion-panel [expanded]="true" class="custom-panel">
                  <mat-expansion-panel-header>
                    <mat-panel-title><mat-icon>calculate</mat-icon> Sumatorias (Transformadas)</mat-panel-title>
                  </mat-expansion-panel-header>
                  <div class="steps-grid">
                    <div class="step-item"><span>n:</span> <strong>{{ stepsExp().n }}</strong></div>
                    <div class="step-item"><span>Σ X':</span> <strong>{{ stepsExp().sumX | number:'1.1-4' }}</strong></div>
                    <div class="step-item"><span>Σ Y':</span> <strong>{{ stepsExp().sumY | number:'1.1-4' }}</strong></div>
                    <div class="step-item"><span>Σ X'Y':</span> <strong>{{ stepsExp().sumXY | number:'1.1-4' }}</strong></div>
                    <div class="step-item"><span>Σ (X')²:</span> <strong>{{ stepsExp().sumX2 | number:'1.1-4' }}</strong></div>
                    <div class="step-item"><span>Σ (Y')²:</span> <strong>{{ stepsExp().sumY2 | number:'1.1-4' }}</strong></div>
                    <div class="step-item"><span><span class="overline-var">X</span>':</span> <strong>{{ stepsExp().meanX | number:'1.1-4' }}</strong></div>
                    <div class="step-item"><span><span class="overline-var">Y</span>':</span> <strong>{{ stepsExp().meanY | number:'1.1-4' }}</strong></div>
                  </div>
                </mat-expansion-panel>

                <mat-expansion-panel [expanded]="true" class="custom-panel">
                  <mat-expansion-panel-header>
                    <mat-panel-title><mat-icon>functions</mat-icon> Cálculo de Coeficientes</mat-panel-title>
                  </mat-expansion-panel-header>
                  <div class="formulas">
                    @if (detailsExp()) {
                      <div class="formula-block">
                        <p class="step-title">1. Calcular pendiente (b):</p>
                        <p class="formula-text">b = (nΣX'Y' - ΣX'ΣY') / (nΣ(X')² - (ΣX')²)</p>
                        <p class="substitution">{{ detailsExp()?.bStr }}</p>
                      </div>
                      
                      <div class="formula-block">
                        <p class="step-title">2. Calcular ln(a):</p>
                        <p class="formula-text">ln(a) = <span class="overline-var">Y</span>' - b<span class="overline-var">X</span>'</p>
                        <p class="substitution">{{ detailsExp()?.logAStr }}</p>
                      </div>

                      <div class="formula-block">
                        <p class="step-title">3. Calcular a:</p>
                        <p class="formula-text">a = e^(ln(a))</p>
                        <p class="substitution">{{ detailsExp()?.aStr }}</p>
                      </div>
                      
                      <div class="final-equation-box">
                        <mat-icon>stars</mat-icon>
                        <span><strong>Ecuación Final:</strong> Y = {{ detailsExp()?.a | number:'1.0-4' }} * e^({{ detailsExp()?.b | number:'1.0-4' }}X)</span>
                      </div>
                    } @else {
                      <p class="error-msg"><mat-icon>error_outline</mat-icon> Faltan datos o división por cero.</p>
                    }
                  </div>
                </mat-expansion-panel>

                <mat-expansion-panel class="custom-panel">
                  <mat-expansion-panel-header>
                    <mat-panel-title><mat-icon>query_stats</mat-icon> Cálculo de Errores (Sxy, r, R²)</mat-panel-title>
                  </mat-expansion-panel-header>
                  <div class="formulas">
                    @if (pearsonExp() && detailsExp()) {
                      <div class="formula-block">
                        <p class="step-title">1. Error Estándar de la Estimación (Sxy):</p>
                        <p class="formula-text">Sxy = √[(Σ(Y')² - ln(a)ΣY' - bΣX'Y') / (n - 2)]</p>
                        <p class="substitution">Sxy = √[({{ stepsExp().sumY2 | number:'1.0-4' }} - ({{ detailsExp()?.intercept | number:'1.0-4' }}) * {{ stepsExp().sumY | number:'1.0-4' }} - ({{ detailsExp()?.b | number:'1.0-4' }}) * {{ stepsExp().sumXY | number:'1.0-4' }}) / ({{ stepsExp().n }} - 2)] = {{ getSyx(stepsExp(), detailsExp()) | number:'1.0-4' }}</p>
                      </div>

                      <div class="formula-block">
                        <p class="step-title">2. Coeficiente de Correlación de Pearson (r):</p>
                        <p class="formula-text">r = (nΣX'Y' - ΣX'ΣY') / √([nΣ(X')² - (ΣX')²][nΣ(Y')² - (ΣY')²])</p>
                        <p class="substitution">r = ({{ stepsExp().n }} * {{ stepsExp().sumXY | number:'1.0-4' }} - {{ stepsExp().sumX | number:'1.0-4' }} * {{ stepsExp().sumY | number:'1.0-4' }}) / √([{{ stepsExp().n }} * {{ stepsExp().sumX2 | number:'1.0-4' }} - ({{ stepsExp().sumX | number:'1.0-4' }})²][{{ stepsExp().n }} * {{ stepsExp().sumY2 | number:'1.0-4' }} - ({{ stepsExp().sumY | number:'1.0-4' }})²]) = {{ pearsonExp().r | number:'1.0-4' }}</p>
                      </div>

                      <div class="formula-block">
                        <p class="step-title">3. Coeficiente de Determinación (R²):</p>
                        <p class="formula-text">R² = r²</p>
                        <p class="substitution">R² = ({{ pearsonExp().r | number:'1.0-4' }})² = {{ pearsonExp().r2 | number:'1.0-4' }}</p>
                      </div>
                    } @else {
                      <p class="error-msg"><mat-icon>error_outline</mat-icon> Cálculos de error no disponibles.</p>
                    }
                  </div>
                </mat-expansion-panel>
              </div>
            </mat-tab>

            <!-- POTENCIAL -->
            <mat-tab>
              <ng-template mat-tab-label><mat-icon class="tab-icon">ssid_chart</mat-icon> Potencial</ng-template>
              <div class="tab-content">
                <div class="transformation-note">
                  <mat-icon>transform</mat-icon>
                  <span>Transformación: <strong>X' = log(X)</strong> y <strong>Y' = log(Y)</strong></span>
                </div>
                
                <mat-expansion-panel [expanded]="true" class="custom-panel">
                  <mat-expansion-panel-header>
                    <mat-panel-title><mat-icon>calculate</mat-icon> Sumatorias (Transformadas)</mat-panel-title>
                  </mat-expansion-panel-header>
                  <div class="steps-grid">
                    <div class="step-item"><span>n:</span> <strong>{{ stepsPot().n }}</strong></div>
                    <div class="step-item"><span>Σ X':</span> <strong>{{ stepsPot().sumX | number:'1.1-4' }}</strong></div>
                    <div class="step-item"><span>Σ Y':</span> <strong>{{ stepsPot().sumY | number:'1.1-4' }}</strong></div>
                    <div class="step-item"><span>Σ X'Y':</span> <strong>{{ stepsPot().sumXY | number:'1.1-4' }}</strong></div>
                    <div class="step-item"><span>Σ (X')²:</span> <strong>{{ stepsPot().sumX2 | number:'1.1-4' }}</strong></div>
                    <div class="step-item"><span>Σ (Y')²:</span> <strong>{{ stepsPot().sumY2 | number:'1.1-4' }}</strong></div>
                    <div class="step-item"><span><span class="overline-var">X</span>':</span> <strong>{{ stepsPot().meanX | number:'1.1-4' }}</strong></div>
                    <div class="step-item"><span><span class="overline-var">Y</span>':</span> <strong>{{ stepsPot().meanY | number:'1.1-4' }}</strong></div>
                  </div>
                </mat-expansion-panel>

                <mat-expansion-panel [expanded]="true" class="custom-panel">
                  <mat-expansion-panel-header>
                    <mat-panel-title><mat-icon>functions</mat-icon> Cálculo de Coeficientes</mat-panel-title>
                  </mat-expansion-panel-header>
                  <div class="formulas">
                    @if (detailsPot()) {
                      <div class="formula-block">
                        <p class="step-title">1. Calcular pendiente (b):</p>
                        <p class="formula-text">b = (nΣX'Y' - ΣX'ΣY') / (nΣ(X')² - (ΣX')²)</p>
                        <p class="substitution">{{ detailsPot()?.bStr }}</p>
                      </div>
                      
                      <div class="formula-block">
                        <p class="step-title">2. Calcular log(a):</p>
                        <p class="formula-text">log(a) = <span class="overline-var">Y</span>' - b<span class="overline-var">X</span>'</p>
                        <p class="substitution">{{ detailsPot()?.logAStr }}</p>
                      </div>

                      <div class="formula-block">
                        <p class="step-title">3. Calcular a:</p>
                        <p class="formula-text">a = 10^(log(a))</p>
                        <p class="substitution">{{ detailsPot()?.aStr }}</p>
                      </div>
                      
                      <div class="final-equation-box">
                        <mat-icon>stars</mat-icon>
                        <span><strong>Ecuación Final:</strong> Y = {{ detailsPot()?.a | number:'1.0-4' }} * X^({{ detailsPot()?.b | number:'1.0-4' }})</span>
                      </div>
                    } @else {
                      <p class="error-msg"><mat-icon>error_outline</mat-icon> Faltan datos o división por cero.</p>
                    }
                  </div>
                </mat-expansion-panel>

                <mat-expansion-panel class="custom-panel">
                  <mat-expansion-panel-header>
                    <mat-panel-title><mat-icon>query_stats</mat-icon> Cálculo de Errores (Sxy, r, R²)</mat-panel-title>
                  </mat-expansion-panel-header>
                  <div class="formulas">
                    @if (pearsonPot() && detailsPot()) {
                      <div class="formula-block">
                        <p class="step-title">1. Error Estándar de la Estimación (Sxy):</p>
                        <p class="formula-text">Sxy = √[(Σ(Y')² - log(a)ΣY' - bΣX'Y') / (n - 2)]</p>
                        <p class="substitution">Sxy = √[({{ stepsPot().sumY2 | number:'1.0-4' }} - ({{ detailsPot()?.intercept | number:'1.0-4' }}) * {{ stepsPot().sumY | number:'1.0-4' }} - ({{ detailsPot()?.b | number:'1.0-4' }}) * {{ stepsPot().sumXY | number:'1.0-4' }}) / ({{ stepsPot().n }} - 2)] = {{ getSyx(stepsPot(), detailsPot()) | number:'1.0-4' }}</p>
                      </div>

                      <div class="formula-block">
                        <p class="step-title">2. Coeficiente de Correlación de Pearson (r):</p>
                        <p class="formula-text">r = (nΣX'Y' - ΣX'ΣY') / √([nΣ(X')² - (ΣX')²][nΣ(Y')² - (ΣY')²])</p>
                        <p class="substitution">r = ({{ stepsPot().n }} * {{ stepsPot().sumXY | number:'1.0-4' }} - {{ stepsPot().sumX | number:'1.0-4' }} * {{ stepsPot().sumY | number:'1.0-4' }}) / √([{{ stepsPot().n }} * {{ stepsPot().sumX2 | number:'1.0-4' }} - ({{ stepsPot().sumX | number:'1.0-4' }})²][{{ stepsPot().n }} * {{ stepsPot().sumY2 | number:'1.0-4' }} - ({{ stepsPot().sumY | number:'1.0-4' }})²]) = {{ pearsonPot().r | number:'1.0-4' }}</p>
                      </div>

                      <div class="formula-block">
                        <p class="step-title">3. Coeficiente de Determinación (R²):</p>
                        <p class="formula-text">R² = r²</p>
                        <p class="substitution">R² = ({{ pearsonPot().r | number:'1.0-4' }})² = {{ pearsonPot().r2 | number:'1.0-4' }}</p>
                      </div>
                    } @else {
                      <p class="error-msg"><mat-icon>error_outline</mat-icon> Cálculos de error no disponibles.</p>
                    }
                  </div>
                </mat-expansion-panel>
              </div>
            </mat-tab>
          </mat-tab-group>
        </mat-card-content>
      </mat-card>
    }
  `,
  styles: [`
    /* Card wrapper */
    .procedure-card {
      border-radius: var(--radius) !important;
      overflow: hidden;
      border: 1px solid var(--border) !important;
      box-shadow: var(--shadow-sm) !important;
    }

    /* Gradient header */
    .custom-header {
      background: linear-gradient(135deg, var(--primary) 0%, #6366f1 100%) !important;
      color: white !important;
      padding: 20px 24px !important;
      margin-bottom: 0 !important;
    }

    .header-icon {
      display: flex; align-items: center; justify-content: center;
      background: rgba(255,255,255,0.2);
      border-radius: 10px; width: 38px; height: 38px;
      color: white; margin-right: 14px; flex-shrink: 0;
    }

    .mat-mdc-card-title  { color: white !important; font-size: 1.1rem !important; font-weight: 700 !important; }
    .mat-mdc-card-subtitle { color: rgba(255,255,255,0.75) !important; }

    /* Tab body */
    .content-no-padding { padding: 0 !important; }

    .modern-tabs { background: white !important; }

    .tab-content {
      padding: 24px;
      background: var(--gray-50);
      min-height: 400px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    /* Expansion panels */
    .custom-panel {
      margin-bottom: 0 !important;
      border-radius: var(--radius-sm) !important;
      border: 1px solid var(--border) !important;
      box-shadow: none !important;
      background: white !important;
    }

    /* Transformation note */
    .transformation-note {
      display: flex; align-items: center; gap: 10px;
      background: var(--primary-surface);
      border: 1px solid #c7d2fe;
      padding: 10px 16px;
      border-radius: var(--radius-sm);
      color: var(--primary-dark);
      font-size: 0.9rem;
      font-weight: 500;
    }

    .transformation-note mat-icon { color: var(--primary); font-size: 18px; width: 18px; height: 18px; flex-shrink: 0; }

    /* Summation grid */
    .steps-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
      gap: 10px;
      padding: 16px;
      background: var(--gray-50);
      border-radius: var(--radius-sm);
      border: 1px dashed var(--gray-200);
    }

    .step-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 9px 14px;
      background: white;
      border: 1px solid var(--border);
      border-radius: 8px;
    }

    .step-item span { color: var(--gray-500); font-size: 0.85rem; font-weight: 500; }
    .step-item strong { color: var(--primary-dark); font-family: 'JetBrains Mono', monospace; font-size: 0.9rem; }

    /* Formulas section */
    .formulas { display: flex; flex-direction: column; gap: 0; }

    .formula-block {
      padding: 18px 20px;
      border-bottom: 1px solid var(--gray-100);
    }

    .formula-block:last-child { border-bottom: none; }

    .step-title {
      font-weight: 600;
      color: var(--gray-700);
      font-size: 0.9rem;
      margin: 0 0 10px;
    }

    .formula-text {
      font-family: 'JetBrains Mono', monospace;
      background: var(--gray-50);
      border: 1px solid var(--border);
      border-left: 4px solid var(--primary-light);
      padding: 10px 14px;
      border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
      margin: 8px 0;
      font-size: 0.85rem;
      color: var(--gray-700);
      overflow-x: auto;
    }

    .overline-var { text-decoration: overline; font-weight: 700; }

    .substitution {
      font-family: 'JetBrains Mono', monospace;
      font-size: 0.82rem;
      color: var(--primary-dark);
      background: var(--primary-surface);
      padding: 8px 14px;
      border-radius: var(--radius-sm);
      line-height: 1.7;
      word-break: break-all;
      display: block;
    }

    /* Final equation box */
    .final-equation-box {
      display: flex; align-items: center; gap: 12px;
      background: var(--accent-surface);
      border: 1px solid var(--accent-light);
      border-radius: var(--radius-sm);
      padding: 14px 18px;
      margin-top: 6px;
      color: #0891b2;
      font-size: 0.95rem;
      font-weight: 600;
    }

    .final-equation-box mat-icon { color: var(--accent); font-size: 20px; width: 20px; height: 20px; flex-shrink: 0; }

    /* Error message */
    .error-msg {
      display: flex; align-items: center; gap: 8px;
      color: var(--danger);
      background: var(--danger-surface);
      border: 1px solid #fca5a5;
      padding: 12px 16px;
      border-radius: var(--radius-sm);
      font-size: 0.85rem;
      margin: 0;
    }

    .error-msg mat-icon { font-size: 16px; width: 16px; height: 16px; flex-shrink: 0; }
  `]
})
export class MathProcedureComponent {
  state = inject(AppStateService);
  stats = inject(StatisticsService);
  math = Math;

  stepsLinear = computed(() => this.stats.getIntermediateSteps(this.state.dataPoints()));

  stepsExp = computed(() => {
    const data = this.state.dataPoints()
      .map(p => ({ x: p.x, y: p.y > 0 ? Math.log(p.y) : 0 })); // ln
    return this.stats.getIntermediateSteps(data);
  });

  stepsPot = computed(() => {
    const data = this.state.dataPoints()
      .map(p => ({ x: p.x > 0 ? Math.log10(p.x) : 0, y: p.y > 0 ? Math.log10(p.y) : 0 })); // log10
    return this.stats.getIntermediateSteps(data);
  });

  private getDetails(steps: any, type: 'LINEAR' | 'EXP' | 'POT') {
    if (!steps || steps.n < 2) return null;

    const n = steps.n;
    const sX = steps.sumX;
    const sY = steps.sumY;
    const sXY = steps.sumXY;
    const sX2 = steps.sumX2;
    const meanX = steps.meanX;
    const meanY = steps.meanY;

    const denominator = (n * sX2) - (sX * sX);
    if (denominator === 0) return null;

    const b = (n * sXY - sX * sY) / denominator; // Slope (b)
    const intercept = meanY - b * meanX; // Intercept (a or lnA or logA)

    if (type === 'EXP') {
      const a = Math.exp(intercept);
      return {
        b, a, intercept,
        bStr: `b = (${n} * ${sXY.toFixed(4)} - ${sX.toFixed(4)} * ${sY.toFixed(4)}) / (${n} * ${sX2.toFixed(4)} - (${sX.toFixed(4)})²) = ${b.toFixed(4)}`,
        logAStr: `ln(a) = ${meanY.toFixed(4)} - (${b.toFixed(4)}) * ${meanX.toFixed(4)} = ${intercept.toFixed(4)}`,
        aStr: `a = e^(${intercept.toFixed(4)}) = ${a.toFixed(4)}`,
      };
    } else if (type === 'POT') {
      const a = Math.pow(10, intercept);
      return {
        b, a, intercept,
        bStr: `b = (${n} * ${sXY.toFixed(4)} - ${sX.toFixed(4)} * ${sY.toFixed(4)}) / (${n} * ${sX2.toFixed(4)} - (${sX.toFixed(4)})²) = ${b.toFixed(4)}`,
        logAStr: `log(a) = ${meanY.toFixed(4)} - (${b.toFixed(4)}) * ${meanX.toFixed(4)} = ${intercept.toFixed(4)}`,
        aStr: `a = 10^(${intercept.toFixed(4)}) = ${a.toFixed(4)}`,
      };
    } else {
      return {
        b, a: intercept, intercept,
        bStr: `b = (${n} * ${sXY.toFixed(4)} - ${sX.toFixed(4)} * ${sY.toFixed(4)}) / (${n} * ${sX2.toFixed(4)} - (${sX.toFixed(4)})²) = ${b.toFixed(4)}`,
        aStr: `a = ${meanY.toFixed(4)} - (${b.toFixed(4)}) * ${meanX.toFixed(4)} = ${intercept.toFixed(4)}`,
      };
    }
  }

  getSyx(steps: any, details: any): number {
    if (!steps || !details || steps.n <= 2) return 0;
    const numerator = steps.sumY2 - details.intercept * steps.sumY - details.b * steps.sumXY;
    return Math.sqrt(Math.max(0, numerator / (steps.n - 2)));
  }

  detailsLinear = computed(() => this.getDetails(this.stepsLinear(), 'LINEAR'));
  detailsExp = computed(() => this.getDetails(this.stepsExp(), 'EXP'));
  detailsPot = computed(() => this.getDetails(this.stepsPot(), 'POT'));

  pearsonLinear = computed(() => this.stats.calculatePearson(this.stepsLinear()));
  pearsonExp = computed(() => this.stats.calculatePearson(this.stepsExp()));
  pearsonPot = computed(() => this.stats.calculatePearson(this.stepsPot()));
}
