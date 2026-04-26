import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { AppStateService } from '../../services/app-state.service';

@Component({
  selector: 'app-model-comparison',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule],
  template: `
    @if (state.bestModel()) {
      <mat-card class="recommendation-card">
        <mat-card-header>
          <div mat-card-avatar class="header-image">
            <mat-icon color="primary">auto_awesome</mat-icon>
          </div>
          <mat-card-title>Modelo Recomendado</mat-card-title>
          <mat-card-subtitle>Basado en el coeficiente de determinación (R²)</mat-card-subtitle>
        </mat-card-header>
        <mat-card-content>
          <div class="recommendation-content">
            <p>El mejor modelo para tus datos es la <strong>Regresión {{ state.bestModel()?.type }}</strong>.</p>
            <p>Este modelo explica el <strong>{{ (state.bestModel()?.r2! * 100).toFixed(2) }}%</strong> de la variabilidad de los datos.</p>
            
            <div class="summary-box">
              <p><strong>R²:</strong> {{ state.bestModel()?.r2?.toFixed(6) }}</p>
              <p><strong>Error (MSE):</strong> {{ state.bestModel()?.mse?.toFixed(6) }}</p>
            </div>

            <p class="description">
              @if (state.bestModel()?.r2! > 0.9) {
                El ajuste es excelente. El modelo representa casi perfectamente la tendencia de los datos.
              } @else if (state.bestModel()?.r2! > 0.7) {
                El ajuste es bueno. Existe una correlación fuerte entre las variables.
              } @else {
                El ajuste es moderado o bajo. Los datos presentan mucha dispersión o podrían requerir otro tipo de análisis.
              }
            </p>
          </div>
        </mat-card-content>
      </mat-card>
    }
  `,
  styles: [`
    .recommendation-card { margin-top: 20px; border: 2px solid #3f51b5; background-color: #f0f4ff; }
    .header-image { display: flex; align-items: center; justify-content: center; }
    .recommendation-content { padding-top: 15px; }
    .summary-box { background: white; border: 1px solid #ddd; padding: 15px; border-radius: 8px; margin: 15px 0; }
    .description { font-style: italic; color: #555; }
  `]
})
export class ModelComparisonComponent {
  state = inject(AppStateService);
}
