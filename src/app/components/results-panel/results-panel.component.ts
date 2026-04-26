import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { AppStateService } from '../../services/app-state.service';

@Component({
  selector: 'app-results-panel',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatDividerModule],
  template: `
    <div class="results-grid">
      @for (res of state.results(); track res.type) {
        <mat-card class="result-card" [class.invalid]="!res.isValid">
          <mat-card-header>
            <mat-card-title>{{ res.type }}</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            @if (res.isValid) {
              <div class="equation">
                <strong>Ecuación:</strong>
                <p>{{ res.equation }}</p>
              </div>
              <mat-divider></mat-divider>
              <div class="metrics">
                <p><strong>R²:</strong> {{ res.r2.toFixed(4) }}</p>
                <p><strong>MSE:</strong> {{ res.mse.toFixed(4) }}</p>
              </div>
            } @else {
              <p class="error-msg">{{ res.message }}</p>
            }
          </mat-card-content>
        </mat-card>
      }
    </div>
  `,
  styles: [`
    .results-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 20px; margin-top: 20px; }
    .result-card { border-top: 4px solid #3f51b5; }
    .result-card.invalid { border-top-color: #f44336; opacity: 0.8; }
    .equation { margin: 15px 0; font-family: 'Courier New', Courier, monospace; background: #f5f5f5; padding: 10px; border-radius: 4px; }
    .metrics { margin-top: 15px; }
    .error-msg { color: #f44336; font-style: italic; margin-top: 10px; }
  `]
})
export class ResultsPanelComponent {
  state = inject(AppStateService);
}
