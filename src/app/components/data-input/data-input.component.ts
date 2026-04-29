import { Component, ElementRef, inject, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { AppStateService } from '../../services/app-state.service';
import * as Papa from 'papaparse';

@Component({
  selector: 'app-data-input',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatDividerModule,
    MatTooltipModule
  ],
  template: `
    <div class="input-card">
      <!-- Header -->
      <div class="card-header">
        <div class="header-icon">
          <mat-icon>add_chart</mat-icon>
        </div>
        <div>
          <h2 class="card-title">Ingreso de Datos</h2>
          <p class="card-subtitle">Añade puntos manualmente o importa un CSV</p>
        </div>
      </div>

      <!-- Form -->
      <form [formGroup]="dataForm" (ngSubmit)="addPoint()" class="point-form">
        <mat-form-field appearance="outline" class="field">
          <mat-label>Valor X</mat-label>
          <input matInput type="number" formControlName="x" #inputX placeholder="Ej: 1" id="input-x">
          <mat-icon matPrefix class="prefix-icon">straighten</mat-icon>
        </mat-form-field>

        <mat-form-field appearance="outline" class="field">
          <mat-label>Valor Y</mat-label>
          <input matInput type="number" formControlName="y" placeholder="Ej: 2.5" id="input-y">
          <mat-icon matPrefix class="prefix-icon">straighten</mat-icon>
        </mat-form-field>

        <button
          mat-flat-button
          type="submit"
          class="add-btn"
          [disabled]="dataForm.invalid"
          aria-label="Agregar punto de datos"
        >
          <mat-icon>add</mat-icon>
          Agregar punto
        </button>
      </form>

      <mat-divider class="divider" />

      <!-- File & Clear -->
      <div class="secondary-actions">
        <input type="file" #fileInput (change)="onFileSelected($event)" accept=".csv" class="hidden" aria-label="Seleccionar archivo CSV">
        <button
          mat-stroked-button
          class="import-btn"
          (click)="fileInput.click()"
          matTooltip="Importar datos desde un archivo CSV (columnas: x, y)"
          aria-label="Importar CSV"
        >
          <mat-icon>upload_file</mat-icon>
          Importar CSV
        </button>
        <button
          mat-stroked-button
          class="clear-btn"
          (click)="clearAll()"
          matTooltip="Eliminar todos los puntos cargados"
          aria-label="Limpiar todos los datos"
        >
          <mat-icon>delete_sweep</mat-icon>
          Limpiar todo
        </button>
      </div>

      <!-- Point count badge -->
      @if (state.dataPoints().length > 0) {
        <div class="points-badge" role="status" aria-live="polite">
          <mat-icon>scatter_plot</mat-icon>
          <span>{{ state.dataPoints().length }} punto{{ state.dataPoints().length !== 1 ? 's' : '' }} cargado{{ state.dataPoints().length !== 1 ? 's' : '' }}</span>
        </div>
      }

      @if (state.dataPoints().length < 2) {
        <p class="hint-text" role="note">
          <mat-icon>info</mat-icon>
          Necesitas al menos 2 puntos para calcular regresiones.
        </p>
      }
    </div>
  `,
  styles: [`
    .input-card {
      background: white;
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    /* Header */
    .card-header {
      display: flex;
      align-items: flex-start;
      gap: 12px;
    }

    .header-icon {
      width: 38px;
      height: 38px;
      border-radius: 10px;
      background: var(--primary-surface);
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--primary);
      flex-shrink: 0;
    }

    .header-icon mat-icon { font-size: 20px; width: 20px; height: 20px; }

    .card-title {
      margin: 0;
      font-size: 0.95rem;
      font-weight: 600;
      color: var(--gray-900);
      line-height: 1.3;
    }

    .card-subtitle {
      margin: 2px 0 0;
      font-size: 0.75rem;
      color: var(--gray-400);
    }

    /* Form */
    .point-form {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .field { width: 100%; }

    .prefix-icon {
      font-size: 16px !important;
      width: 16px !important;
      height: 16px !important;
      color: var(--gray-400) !important;
      margin-right: 4px !important;
    }

    .add-btn {
      width: 100%;
      height: 44px;
      background: linear-gradient(135deg, var(--primary), var(--primary-dark)) !important;
      color: white !important;
      border-radius: var(--radius-sm) !important;
      font-weight: 600 !important;
      font-size: 0.85rem !important;
      margin-top: 4px;
      gap: 6px;
      transition: opacity 0.2s, transform 0.1s !important;
    }

    .add-btn:not([disabled]):hover { opacity: 0.9 !important; transform: translateY(-1px); }
    .add-btn:not([disabled]):active { transform: translateY(0); }
    .add-btn[disabled] { opacity: 0.5 !important; }

    /* Divider */
    .divider { margin: 0 !important; }

    /* Secondary actions */
    .secondary-actions {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }

    .import-btn, .clear-btn {
      flex: 1;
      min-width: 110px;
      height: 38px;
      border-radius: var(--radius-sm) !important;
      font-size: 0.78rem !important;
      font-weight: 500 !important;
      gap: 4px !important;
    }

    .import-btn {
      color: var(--primary) !important;
      border-color: var(--primary-light) !important;
    }

    .clear-btn {
      color: var(--danger) !important;
      border-color: #fca5a5 !important;
    }

    /* Badge */
    .points-badge {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 8px 14px;
      background: var(--success-surface);
      color: #065f46;
      border-radius: var(--radius-sm);
      font-size: 0.8rem;
      font-weight: 500;
      animation: fadeIn 0.3s ease;
    }

    .points-badge mat-icon { font-size: 16px; width: 16px; height: 16px; }

    /* Hint */
    .hint-text {
      display: flex;
      align-items: center;
      gap: 6px;
      margin: 0;
      font-size: 0.75rem;
      color: var(--gray-400);
    }

    .hint-text mat-icon { font-size: 15px; width: 15px; height: 15px; }

    .hidden { display: none; }

    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DataInputComponent {
  private fb = inject(FormBuilder);
  state = inject(AppStateService);
  @ViewChild('inputX') inputX!: ElementRef<HTMLInputElement>;

  dataForm = this.fb.group({
    x: [<number | null>null, [Validators.required]],
    y: [<number | null>null, [Validators.required]]
  });

  addPoint() {
    if (this.dataForm.valid) {
      const val = this.dataForm.value;
      this.state.addDataPoint({ x: Number(val.x), y: Number(val.y) });
      this.dataForm.reset();
      this.inputX.nativeElement.focus();
    }
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) {
      Papa.parse(file, {
        header: false,
        dynamicTyping: true,
        skipEmptyLines: true,
        complete: (results) => {
          const points = (results.data as unknown[][])
            .map((row) => ({
              x: Number(String(row[0]).replace(',', '.')),
              y: Number(String(row[1]).replace(',', '.')),
            }))
            .filter((p) => !isNaN(p.x) && !isNaN(p.y));
          if (points.length > 0) {
            this.state.setData([...this.state.dataPoints(), ...points]);
          }
          input.value = '';
        }
      });
    }
  }

  clearAll() {
    this.state.clearData();
  }
}
