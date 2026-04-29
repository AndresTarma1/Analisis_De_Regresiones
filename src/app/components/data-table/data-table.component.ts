import { Component, computed, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatTooltipModule } from '@angular/material/tooltip';
import { AppStateService } from '../../services/app-state.service';
import { RegressionType } from '../../models/regression.models';

@Component({
  selector: 'app-data-table',
  imports: [
    CommonModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatButtonToggleModule,
    MatTooltipModule
  ],
  template: `
    <div class="table-card">
      <!-- Header -->
      <div class="table-header">
        <div class="header-left">
          <h3 class="table-title">Tabla de Análisis</h3>
          <p class="table-subtitle">Cálculos intermedios paso a paso</p>
        </div>

        <div class="header-right">
          <button
            mat-icon-button
            class="save-icon-btn"
            (click)="saveWithPrompt()"
            [disabled]="state.dataPoints().length < 2"
            matTooltip="Guardar en historial"
            aria-label="Guardar análisis en historial"
          >
            <mat-icon>bookmark_add</mat-icon>
          </button>
        </div>
      </div>

      <!-- Toggle -->
      <div class="toggle-row">
        <mat-button-toggle-group
          [value]="selectedType()"
          (change)="setType($event.value)"
          aria-label="Seleccionar modelo de regresión"
          class="model-toggle"
        >
          <mat-button-toggle [value]="RegressionType.LINEAR">
            <mat-icon class="toggle-icon">show_chart</mat-icon> Lineal
          </mat-button-toggle>
          <mat-button-toggle [value]="RegressionType.EXPONENTIAL">
            <mat-icon class="toggle-icon">trending_up</mat-icon> Exponencial
          </mat-button-toggle>
          <mat-button-toggle [value]="RegressionType.POTENTIAL">
            <mat-icon class="toggle-icon">ssid_chart</mat-icon> Potencial
          </mat-button-toggle>
        </mat-button-toggle-group>
      </div>

      <!-- Table -->
      @if (state.dataPoints().length === 0) {
        <div class="empty-state" role="status">
          <mat-icon>table_rows</mat-icon>
          <p>Agrega puntos para ver la tabla de análisis.</p>
        </div>
      } @else {
        <div class="table-wrap">
          <table mat-table [dataSource]="analysisData()" class="data-table" aria-label="Tabla de datos y cálculos intermedios">

            <ng-container matColumnDef="index">
              <th mat-header-cell *matHeaderCellDef>#</th>
              <td mat-cell *matCellDef="let e; let i = index">{{ i + 1 }}</td>
            </ng-container>

            <ng-container matColumnDef="x">
              <th mat-header-cell *matHeaderCellDef>X</th>
              <td mat-cell *matCellDef="let e">{{ e.x | number:'1.0-4' }}</td>
            </ng-container>

            <ng-container matColumnDef="y">
              <th mat-header-cell *matHeaderCellDef>Y</th>
              <td mat-cell *matCellDef="let e">{{ e.y | number:'1.0-4' }}</td>
            </ng-container>

            <ng-container matColumnDef="xPrime">
              <th mat-header-cell *matHeaderCellDef>
                @if (selectedType() === RegressionType.EXPONENTIAL) { X' = X }
                @else if (selectedType() === RegressionType.POTENTIAL) { X' = log(X) }
                @else { X' }
              </th>
              <td mat-cell *matCellDef="let e">{{ e.isValid ? (e.xPrime | number:'1.0-4') : 'N/A' }}</td>
            </ng-container>

            <ng-container matColumnDef="yPrime">
              <th mat-header-cell *matHeaderCellDef>
                @if (selectedType() === RegressionType.EXPONENTIAL) { Y' = ln(Y) }
                @else if (selectedType() === RegressionType.POTENTIAL) { Y' = log(Y) }
                @else { Y' }
              </th>
              <td mat-cell *matCellDef="let e">{{ e.isValid ? (e.yPrime | number:'1.0-4') : 'N/A' }}</td>
            </ng-container>

            <ng-container matColumnDef="xPrime2">
              <th mat-header-cell *matHeaderCellDef>
                @if (selectedType() === RegressionType.LINEAR) { X² } @else { (X')² }
              </th>
              <td mat-cell *matCellDef="let e">{{ e.isValid ? (e.xPrime2 | number:'1.0-4') : 'N/A' }}</td>
            </ng-container>

            <ng-container matColumnDef="yPrime2">
              <th mat-header-cell *matHeaderCellDef>
                @if (selectedType() === RegressionType.LINEAR) { Y² } @else { (Y')² }
              </th>
              <td mat-cell *matCellDef="let e">{{ e.isValid ? (e.yPrime2 | number:'1.0-4') : 'N/A' }}</td>
            </ng-container>

            <ng-container matColumnDef="xPrimeYPrime">
              <th mat-header-cell *matHeaderCellDef>
                @if (selectedType() === RegressionType.LINEAR) { XY } @else { X'Y' }
              </th>
              <td mat-cell *matCellDef="let e">{{ e.isValid ? (e.xPrimeYPrime | number:'1.0-4') : 'N/A' }}</td>
            </ng-container>

            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef></th>
              <td mat-cell *matCellDef="let e; let i = index">
                <button
                  mat-icon-button
                  class="delete-row-btn"
                  (click)="remove(i)"
                  [matTooltip]="'Eliminar fila ' + (i + 1)"
                  [attr.aria-label]="'Eliminar punto ' + (i + 1)"
                >
                  <mat-icon>close</mat-icon>
                </button>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns(); sticky: true"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns();"></tr>
          </table>
        </div>
      }
    </div>
  `,
  styles: [`
    .table-card {
      background: white;
      border: 1px solid var(--border);
      border-radius: var(--radius);
      overflow: hidden;
      display: flex;
      flex-direction: column;
      min-height: 400px;
    }

    /* Header */
    .table-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 16px 20px;
      border-bottom: 1px solid var(--border);
    }

    .table-title { margin: 0; font-size: 0.95rem; font-weight: 600; color: var(--gray-900); }
    .table-subtitle { margin: 2px 0 0; font-size: 0.75rem; color: var(--gray-400); }

    .header-right { display: flex; align-items: center; gap: 8px; }

    .save-icon-btn {
      color: var(--primary) !important;
    }

    .save-icon-btn[disabled] { opacity: 0.4 !important; }

    /* Toggle */
    .toggle-row {
      padding: 12px 20px;
      border-bottom: 1px solid var(--border);
      background: var(--gray-50);
    }

    ::ng-deep .model-toggle .mat-button-toggle {
      font-size: 0.8rem !important;
      font-weight: 500 !important;
    }

    ::ng-deep .model-toggle .mat-button-toggle-checked {
      background: var(--primary-surface) !important;
      color: var(--primary) !important;
    }

    .toggle-icon { font-size: 15px !important; width: 15px !important; height: 15px !important; margin-right: 3px; vertical-align: middle; }

    /* Empty state */
    .empty-state {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 8px;
      color: var(--gray-300);
      padding: 60px;
    }

    .empty-state mat-icon { font-size: 40px; width: 40px; height: 40px; }
    .empty-state p { margin: 0; font-size: 0.85rem; color: var(--gray-400); }

    /* Table container */
    .table-wrap {
      overflow: auto;
      flex: 1;
      max-height: 520px;
    }

    .data-table { width: 100%; min-width: 600px; }

    /* Sticky header override */
    ::ng-deep .data-table th.mat-mdc-header-cell {
      position: sticky;
      top: 0;
      z-index: 2;
    }

    /* Delete btn */
    .delete-row-btn {
      width: 28px !important;
      height: 28px !important;
      color: var(--gray-300) !important;
      transition: color 0.2s !important;
    }

    .delete-row-btn:hover { color: var(--danger) !important; }

    .delete-row-btn mat-icon { font-size: 16px !important; width: 16px !important; height: 16px !important; }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DataTableComponent {
  state = inject(AppStateService);
  RegressionType = RegressionType;

  selectedType = signal<RegressionType>(RegressionType.LINEAR);

  setType(type: RegressionType) {
    this.selectedType.set(type);
  }

  saveWithPrompt() {
    const name = prompt('Nombre para este análisis:', `Análisis ${new Date().toLocaleString()}`);
    if (name !== null) {
      this.state.saveToHistory(name.trim() || `Análisis ${new Date().toLocaleString()}`);
    }
  }

  displayedColumns = computed(() => {
    if (this.selectedType() === RegressionType.LINEAR) {
      return ['index', 'x', 'y', 'xPrime2', 'yPrime2', 'xPrimeYPrime', 'actions'];
    }
    return ['index', 'x', 'y', 'xPrime', 'yPrime', 'xPrime2', 'yPrime2', 'xPrimeYPrime', 'actions'];
  });

  analysisData = computed(() => {
    const type = this.selectedType();
    return this.state.dataPoints().map(p => {
      let xPrime = p.x;
      let yPrime = p.y;
      const isValid = true;

      if (type === RegressionType.EXPONENTIAL) {
        yPrime = p.y > 0 ? Math.log(p.y) : 0;
      } else if (type === RegressionType.POTENTIAL) {
        xPrime = p.x > 0 ? Math.log10(p.x) : 0;
        yPrime = p.y > 0 ? Math.log10(p.y) : 0;
      }

      return {
        ...p,
        isValid,
        xPrime: isValid ? xPrime : null,
        yPrime: isValid ? yPrime : null,
        xPrime2: isValid ? xPrime * xPrime : null,
        yPrime2: isValid ? yPrime * yPrime : null,
        xPrimeYPrime: isValid ? xPrime * yPrime : null,
      };
    });
  });

  remove(index: number) {
    this.state.removeDataPoint(index);
  }
}
