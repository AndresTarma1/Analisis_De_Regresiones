import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { AppStateService } from '../../services/app-state.service';
import { RegressionType } from '../../models/regression.models';

@Component({
  selector: 'app-data-table',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatButtonModule, MatIconModule, MatCardModule, MatButtonToggleModule],
  template: `
    <mat-card class="table-card">
      <mat-card-header>
        <mat-card-title>Tabla de Análisis de Datos</mat-card-title>
        <mat-card-subtitle>Cálculos intermedios paso a paso para modelos de regresión</mat-card-subtitle>
      </mat-card-header>
      <mat-card-content>
        
        <div class="toggle-container">
          <mat-button-toggle-group [value]="selectedType()" (change)="setType($event.value)">
            <mat-button-toggle [value]="RegressionType.LINEAR">Lineal</mat-button-toggle>
            <mat-button-toggle [value]="RegressionType.EXPONENTIAL">Exponencial</mat-button-toggle>
            <mat-button-toggle [value]="RegressionType.POTENTIAL">Potencial</mat-button-toggle>
          </mat-button-toggle-group>
        </div>

        <div class="table-container">
          <table mat-table [dataSource]="analysisData()" class="mat-elevation-z0">
            <ng-container matColumnDef="index">
              <th mat-header-cell *matHeaderCellDef> # </th>
              <td mat-cell *matCellDef="let element; let i = index"> {{i + 1}} </td>
            </ng-container>

            <!-- X Original -->
            <ng-container matColumnDef="x">
              <th mat-header-cell *matHeaderCellDef> X </th>
              <td mat-cell *matCellDef="let element"> {{element.x | number:'1.0-4'}} </td>
            </ng-container>

            <!-- Y Original -->
            <ng-container matColumnDef="y">
              <th mat-header-cell *matHeaderCellDef> Y </th>
              <td mat-cell *matCellDef="let element"> {{element.y | number:'1.0-4'}} </td>
            </ng-container>

            <!-- X' (Transformado) -->
            <ng-container matColumnDef="xPrime">
              <th mat-header-cell *matHeaderCellDef> 
                @if (selectedType() === RegressionType.EXPONENTIAL) { X' = X }
                @else if (selectedType() === RegressionType.POTENTIAL) { X' = log(X) }
                @else { X' }
              </th>
              <td mat-cell *matCellDef="let element">
                 {{ element.isValid ? (element.xPrime | number:'1.0-4') : 'N/A' }}
              </td>
            </ng-container>

            <!-- Y' (Transformado) -->
            <ng-container matColumnDef="yPrime">
              <th mat-header-cell *matHeaderCellDef>
                @if (selectedType() === RegressionType.EXPONENTIAL || selectedType() === RegressionType.POTENTIAL) { Y' = log(Y) }
                @else { Y' }
              </th>
              <td mat-cell *matCellDef="let element">
                {{ element.isValid ? (element.yPrime | number:'1.0-4') : 'N/A' }}
              </td>
            </ng-container>

            <!-- X'^2 -->
            <ng-container matColumnDef="xPrime2">
              <th mat-header-cell *matHeaderCellDef>
                @if (selectedType() === RegressionType.LINEAR) { X² }
                @else { (X')² }
              </th>
              <td mat-cell *matCellDef="let element">
                {{ element.isValid ? (element.xPrime2 | number:'1.0-4') : 'N/A' }}
              </td>
            </ng-container>

            <!-- Y'^2 -->
            <ng-container matColumnDef="yPrime2">
              <th mat-header-cell *matHeaderCellDef>
                @if (selectedType() === RegressionType.LINEAR) { Y² }
                @else { (Y')² }
              </th>
              <td mat-cell *matCellDef="let element">
                {{ element.isValid ? (element.yPrime2 | number:'1.0-4') : 'N/A' }}
              </td>
            </ng-container>

            <!-- X' * Y' -->
            <ng-container matColumnDef="xPrimeYPrime">
              <th mat-header-cell *matHeaderCellDef>
                @if (selectedType() === RegressionType.LINEAR) { XY }
                @else { X'Y' }
              </th>
              <td mat-cell *matCellDef="let element">
                {{ element.isValid ? (element.xPrimeYPrime | number:'1.0-4') : 'N/A' }}
              </td>
            </ng-container>

            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef> </th>
              <td mat-cell *matCellDef="let element; let i = index">
                <button mat-icon-button color="warn" (click)="remove(i)" title="Eliminar punto">
                  <mat-icon>delete</mat-icon>
                </button>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns()"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns();"></tr>

            <tr class="mat-row" *matNoDataRow>
              <td class="mat-cell" colspan="9">No hay datos para analizar.</td>
            </tr>
          </table>
        </div>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .table-card { height: 100%; }
    .toggle-container { margin-bottom: 15px; display: flex; justify-content: center; }
    .table-container { max-height: 500px; overflow: auto; }
    table { width: 100%; }
    th.mat-header-cell { background: #f5f5f5; font-weight: bold; color: #333; }
    td.mat-cell { font-family: 'Roboto Mono', monospace; font-size: 0.85rem; }
  `]
})
export class DataTableComponent {
  state = inject(AppStateService);
  RegressionType = RegressionType;

  selectedType = signal<RegressionType>(RegressionType.LINEAR);

  setType(type: RegressionType) {
    this.selectedType.set(type);
  }

  getXPrimeLabel() {
    switch (this.selectedType()) {
      case RegressionType.LINEAR: return '';
      case RegressionType.EXPONENTIAL: return ''; // X' = X
      case RegressionType.POTENTIAL: return '(log X)';
    }
  }

  getYPrimeLabel() {
    switch (this.selectedType()) {
      case RegressionType.LINEAR: return '';
      case RegressionType.EXPONENTIAL: return '(log Y)';
      case RegressionType.POTENTIAL: return '(log Y)';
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
      let isValid = true;

      if (type === RegressionType.EXPONENTIAL) {
        yPrime = p.y > 0 ? Math.log10(p.y) : 0;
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

