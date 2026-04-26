import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatTabsModule } from '@angular/material/tabs';
import { AppStateService } from '../../services/app-state.service';
import { StatisticsService } from '../../services/statistics.service';
import { RegressionType } from '../../models/regression.models';
import {MatIconModule} from '@angular/material/icon';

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
                    <div class="step-item"><span>X̄:</span> <strong>{{ stepsLinear().meanX | number:'1.1-4' }}</strong></div>
                    <div class="step-item"><span>Ȳ:</span> <strong>{{ stepsLinear().meanY | number:'1.1-4' }}</strong></div>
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
                        <p class="formula-text">a = Ȳ - bX̄</p>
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
                    <mat-panel-title><mat-icon>query_stats</mat-icon> Cálculo de Errores (R, R², MSE)</mat-panel-title>
                  </mat-expansion-panel-header>
                  <div class="formulas">
                    @if (metricsLinear()) {
                      <div class="formula-block">
                        <p class="step-title">1. Suma de cuadrados de los residuos (SSres):</p>
                        <p class="formula-text">SSres = Σ(y - ŷ)²</p>
                        <p class="substitution">SSres = {{ metricsLinear()?.ssRes | number:'1.0-4' }}</p>
                      </div>

                      <div class="formula-block">
                        <p class="step-title">2. Suma total de cuadrados (SStot):</p>
                        <p class="formula-text">SStot = Σ(y - Ȳ)²</p>
                        <p class="substitution">SStot = {{ metricsLinear()?.ssTot | number:'1.0-4' }}</p>
                      </div>

                      <div class="formula-block">
                        <p class="step-title">3. Coeficiente de Determinación (R²):</p>
                        <p class="formula-text">R² = 1 - (SSres / SStot)</p>
                        <p class="substitution">R² = 1 - ({{ metricsLinear()?.ssRes | number:'1.0-4' }} / {{ metricsLinear()?.ssTot | number:'1.0-4' }}) = {{ metricsLinear()?.r2 | number:'1.0-4' }}</p>
                      </div>

                      <div class="formula-block">
                        <p class="step-title">4. Coeficiente de Correlación (R):</p>
                        <p class="formula-text">R = √R²</p>
                        <p class="substitution">R = √{{ metricsLinear()?.r2 | number:'1.0-4' }} = {{ metricsLinear()?.r | number:'1.0-4' }}</p>
                      </div>

                      <div class="formula-block">
                        <p class="step-title">5. Error Cuadrático Medio (MSE):</p>
                        <p class="formula-text">MSE = SSres / n</p>
                        <p class="substitution">MSE = {{ metricsLinear()?.ssRes | number:'1.0-4' }} / {{ metricsLinear()?.n }} = {{ metricsLinear()?.mse | number:'1.0-4' }}</p>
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
                  <span>Transformación: <strong>X' = X</strong> y <strong>Y' = log(Y)</strong></span>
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
                    <div class="step-item"><span>X̄':</span> <strong>{{ stepsExp().meanX | number:'1.1-4' }}</strong></div>
                    <div class="step-item"><span>Ȳ':</span> <strong>{{ stepsExp().meanY | number:'1.1-4' }}</strong></div>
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
                        <p class="step-title">2. Calcular log(a):</p>
                        <p class="formula-text">log(a) = Ȳ' - bX̄'</p>
                        <p class="substitution">{{ detailsExp()?.logAStr }}</p>
                      </div>

                      <div class="formula-block">
                        <p class="step-title">3. Calcular a:</p>
                        <p class="formula-text">a = 10^(log(a))</p>
                        <p class="substitution">{{ detailsExp()?.aStr }}</p>
                      </div>
                      
                      <div class="final-equation-box">
                        <mat-icon>stars</mat-icon>
                        <span><strong>Ecuación Final:</strong> Y = {{ detailsExp()?.a | number:'1.0-4' }} * 10^({{ detailsExp()?.b | number:'1.0-4' }}X)</span>
                      </div>
                    } @else {
                      <p class="error-msg"><mat-icon>error_outline</mat-icon> Faltan datos o división por cero.</p>
                    }
                  </div>
                </mat-expansion-panel>

                <mat-expansion-panel class="custom-panel">
                  <mat-expansion-panel-header>
                    <mat-panel-title><mat-icon>query_stats</mat-icon> Cálculo de Errores (R, R², MSE)</mat-panel-title>
                  </mat-expansion-panel-header>
                  <div class="formulas">
                    @if (metricsExp()) {
                      <div class="formula-block">
                        <p class="step-title">1. Suma de cuadrados de los residuos (SSres):</p>
                        <p class="formula-text">SSres = Σ(y - ŷ)²</p>
                        <p class="substitution">SSres = {{ metricsExp()?.ssRes | number:'1.0-4' }}</p>
                      </div>

                      <div class="formula-block">
                        <p class="step-title">2. Suma total de cuadrados (SStot):</p>
                        <p class="formula-text">SStot = Σ(y - Ȳ)²</p>
                        <p class="substitution">SStot = {{ metricsExp()?.ssTot | number:'1.0-4' }}</p>
                      </div>

                      <div class="formula-block">
                        <p class="step-title">3. Coeficiente de Determinación (R²):</p>
                        <p class="formula-text">R² = 1 - (SSres / SStot)</p>
                        <p class="substitution">R² = 1 - ({{ metricsExp()?.ssRes | number:'1.0-4' }} / {{ metricsExp()?.ssTot | number:'1.0-4' }}) = {{ metricsExp()?.r2 | number:'1.0-4' }}</p>
                      </div>

                      <div class="formula-block">
                        <p class="step-title">4. Coeficiente de Correlación (R):</p>
                        <p class="formula-text">R = √R²</p>
                        <p class="substitution">R = √{{ metricsExp()?.r2 | number:'1.0-4' }} = {{ metricsExp()?.r | number:'1.0-4' }}</p>
                      </div>

                      <div class="formula-block">
                        <p class="step-title">5. Error Cuadrático Medio (MSE):</p>
                        <p class="formula-text">MSE = SSres / n</p>
                        <p class="substitution">MSE = {{ metricsExp()?.ssRes | number:'1.0-4' }} / {{ metricsExp()?.n }} = {{ metricsExp()?.mse | number:'1.0-4' }}</p>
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
                    <div class="step-item"><span>X̄':</span> <strong>{{ stepsPot().meanX | number:'1.1-4' }}</strong></div>
                    <div class="step-item"><span>Ȳ':</span> <strong>{{ stepsPot().meanY | number:'1.1-4' }}</strong></div>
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
                        <p class="formula-text">log(a) = Ȳ' - bX̄'</p>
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
                    <mat-panel-title><mat-icon>query_stats</mat-icon> Cálculo de Errores (Pearson r, R², MSE)</mat-panel-title>
                  </mat-expansion-panel-header>
                  <div class="formulas">
                    @if (pearsonPot() && metricsPot()) {
                      <div class="formula-block">
                        <p class="step-title">1. Coeficiente de Correlación de Pearson (r):</p>
                        <p class="formula-text">r = (nΣX'Y' - ΣX'ΣY') / √([nΣ(X')² - (ΣX')²][nΣ(Y')² - (ΣY')²])</p>
                        <p class="substitution">r = ({{ stepsPot().n }} * {{ stepsPot().sumXY | number:'1.0-4' }} - {{ stepsPot().sumX | number:'1.0-4' }} * {{ stepsPot().sumY | number:'1.0-4' }}) / √([{{ stepsPot().n }} * {{ stepsPot().sumX2 | number:'1.0-4' }} - ({{ stepsPot().sumX | number:'1.0-4' }})²][{{ stepsPot().n }} * {{ stepsPot().sumY2 | number:'1.0-4' }} - ({{ stepsPot().sumY | number:'1.0-4' }})²]) = {{ pearsonPot()?.r | number:'1.0-4' }}</p>
                      </div>

                      <div class="formula-block">
                        <p class="step-title">2. Coeficiente de Determinación (R²):</p>
                        <p class="formula-text">R² = r²</p>
                        <p class="substitution">R² = ({{ pearsonPot()?.r | number:'1.0-4' }})² = {{ pearsonPot()?.r2 | number:'1.0-4' }}</p>
                      </div>

                      <div class="formula-block">
                        <p class="step-title">3. Error Cuadrático Medio (MSE):</p>
                        <p class="formula-text">MSE = SSres / n</p>
                        <p class="substitution">MSE = {{ metricsPot()?.ssRes | number:'1.0-4' }} / {{ metricsPot()?.n }} = {{ metricsPot()?.mse | number:'1.0-4' }}</p>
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
    .procedure-card { border-radius: 12px; overflow: hidden; margin-top: 10px; border: 1px solid rgba(0,0,0,0.05); }
    .custom-header { background: linear-gradient(135deg, #3f51b5 0%, #5c6bc0 100%); color: white; padding: 20px; margin-bottom: 0; }
    .header-icon { display: flex; align-items: center; justify-content: center; background: rgba(255,255,255,0.2); border-radius: 50%; color: white; margin-right: 15px;}
    .mat-mdc-card-title { color: white; font-weight: 500; font-size: 1.3rem; margin-bottom: 5px; }
    .mat-mdc-card-subtitle { color: rgba(255,255,255,0.8); }
    
    .content-no-padding { padding: 0 !important; }
    .modern-tabs { background: #fdfdfd; }
    
    .tab-content { padding: 25px; background: #fafafa; min-height: 400px;}
    .custom-panel { margin-bottom: 15px !important; border-radius: 8px !important; border: 1px solid #eee; box-shadow: 0 2px 5px rgba(0,0,0,0.02) !important; }
    .mat-expansion-panel-header { font-weight: 500; color: #333; font-size: 1.05rem; }
    .mat-expansion-panel-header mat-icon { color: #3f51b5; margin-right: 10px; }
    
    .transformation-note { display: flex; align-items: center; background: #e8eaf6; padding: 12px 20px; border-radius: 8px; margin-bottom: 20px; color: #283593; font-size: 1.05rem; }
    .transformation-note mat-icon { margin-right: 10px; }

    .steps-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 15px; padding: 15px; background: #fff; border-radius: 8px; border: 1px dashed #ddd; }
    .step-item { display: flex; justify-content: space-between; padding: 10px 15px; background: #f5f5f5; border-radius: 6px; font-size: 1.1rem; }
    .step-item span { color: #555; }
    .step-item strong { color: #1a237e; font-family: monospace; font-size: 1.15rem; }

    .formulas { padding: 10px 5px; }
    .formula-block { margin-bottom: 25px; padding-bottom: 15px; border-bottom: 1px solid #f0f0f0; }
    .formula-block:last-child { border-bottom: none; margin-bottom: 0; padding-bottom: 0; }
    
    .step-title { font-weight: 600; color: #333; font-size: 1.1rem; margin-bottom: 10px; }
    .formula-text { font-family: 'Courier New', Courier, monospace; background: #f8f9fa; padding: 12px; border-radius: 6px; border-left: 4px solid #ff4081; margin: 10px 0; font-size: 1.05rem; color: #444; }
    .substitution { font-family: monospace; font-size: 1.1rem; color: #0d47a1; margin-left: 15px; line-height: 1.5; word-break: break-all; }
    
    .final-equation-box { display: flex; align-items: center; background: #e3f2fd; border: 1px solid #bbdefb; border-radius: 8px; padding: 15px 20px; margin-top: 20px; color: #1565c0; font-size: 1.15rem; }
    .final-equation-box mat-icon { margin-right: 12px; color: #1976d2; }
    .error-msg { display: flex; align-items: center; color: #d32f2f; padding: 15px; background: #ffebee; border-radius: 8px; }
    .error-msg mat-icon { margin-right: 10px; }
  `]
})
export class MathProcedureComponent {
  state = inject(AppStateService);
  stats = inject(StatisticsService);

  stepsLinear = computed(() => this.stats.getIntermediateSteps(this.state.dataPoints()));
  
  stepsExp = computed(() => {
    const data = this.state.dataPoints()
      .map(p => ({ x: p.x, y: p.y > 0 ? Math.log10(p.y) : 0 })); // log
    return this.stats.getIntermediateSteps(data);
  });

  stepsPot = computed(() => {
    const data = this.state.dataPoints()
      .map(p => ({ x: p.x > 0 ? Math.log10(p.x) : 0, y: p.y > 0 ? Math.log10(p.y) : 0 })); // log
    return this.stats.getIntermediateSteps(data);
  });

  private getDetails(steps: any, isLogA = false) {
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
    const intercept = meanY - b * meanX; // Intercept (a or lnA)
    
    const a = isLogA ? Math.pow(10, intercept) : intercept;

    if (isLogA) {
      return {
        b,
        a,
        bStr: `b = (${n} * ${sXY.toFixed(4)} - ${sX.toFixed(4)} * ${sY.toFixed(4)}) / (${n} * ${sX2.toFixed(4)} - (${sX.toFixed(4)})²) = ${b.toFixed(4)}`,
        logAStr: `log(a) = ${meanY.toFixed(4)} - (${b.toFixed(4)}) * ${meanX.toFixed(4)} = ${intercept.toFixed(4)}`,
        aStr: `a = 10^(${intercept.toFixed(4)}) = ${a.toFixed(4)}`,
      };
    } else {
      return {
        b,
        a,
        bStr: `b = (${n} * ${sXY.toFixed(4)} - ${sX.toFixed(4)} * ${sY.toFixed(4)}) / (${n} * ${sX2.toFixed(4)} - (${sX.toFixed(4)})²) = ${b.toFixed(4)}`,
        aStr: `a = ${meanY.toFixed(4)} - (${b.toFixed(4)}) * ${meanX.toFixed(4)} = ${intercept.toFixed(4)}`,
      };
    }
  }

  detailsLinear = computed(() => this.getDetails(this.stepsLinear(), false));
  detailsExp = computed(() => this.getDetails(this.stepsExp(), true));
  detailsPot = computed(() => this.getDetails(this.stepsPot(), true));

  metricsLinear = computed(() => {
    const res = this.state.results().find(r => r.type === RegressionType.LINEAR);
    return res?.isValid ? this.stats.getMetricsSteps(this.state.dataPoints(), res.predictions) : null;
  });

  metricsExp = computed(() => {
    const res = this.state.results().find(r => r.type === RegressionType.EXPONENTIAL);
    return res?.isValid ? this.stats.getMetricsSteps(this.state.dataPoints(), res.predictions) : null;
  });

  metricsPot = computed(() => {
    const res = this.state.results().find(r => r.type === RegressionType.POTENTIAL);
    return res?.isValid ? this.stats.getMetricsSteps(this.state.dataPoints(), res.predictions) : null;
  });

  pearsonPot = computed(() => {
    return this.stats.calculatePearson(this.stepsPot());
  });
}
