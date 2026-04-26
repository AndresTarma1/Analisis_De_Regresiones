import { Component, ElementRef, inject, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { AppStateService } from '../../services/app-state.service';
import * as Papa from 'papaparse';

@Component({
  selector: 'app-data-input',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule
  ],
  template: `
    <mat-card class="input-card">
      <mat-card-header>
        <mat-card-title>Ingreso de Datos</mat-card-title>
      </mat-card-header>
      <mat-card-content>
        <form [formGroup]="dataForm" (ngSubmit)="addPoint()" class="data-form">
          <mat-form-field appearance="outline">
            <mat-label>Valor X</mat-label>
            <input matInput type="number" formControlName="x" #inputX placeholder="Ej: 1">
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Valor Y</mat-label>
            <input matInput type="number" formControlName="y" #inputY placeholder="Ej: 2.5">
          </mat-form-field>

          <button mat-raised-button h-full color="primary" type="submit" [disabled]="dataForm.invalid">
            <mat-icon>add</mat-icon> Agregar
          </button>
        </form>

        <div class="file-input-container">
          <p>O importa un archivo CSV (formato: x, y)</p>
          <input type="file" #fileInput (change)="onFileSelected($event)" accept=".csv" style="display: none">
          <button mat-stroked-button (click)="fileInput.click()">
            <mat-icon>upload_file</mat-icon> Importar CSV
          </button>
          <button mat-button color="warn" (click)="clearAll()">
            <mat-icon>delete_sweep</mat-icon> Limpiar todo
          </button>
        </div>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .input-card { margin-bottom: 20px; }
    .data-form { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; margin-top: 15px; }
    .file-input-container { margin-top: 20px; display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
    mat-form-field { flex: 1; min-width: 120px; }
  `]
})
export class DataInputComponent {
  private fb = inject(FormBuilder);
  private state = inject(AppStateService);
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

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      Papa.parse(file, {
        header: false,
        dynamicTyping: true,
        skipEmptyLines: true,
        complete: (results) => {
          const points = results.data
            .map((row: any) => ({
              x: Number(String(row[0]).replace(',', '.')),
              y: Number(String(row[1]).replace(',', '.')),
            }))
            .filter((p) => !isNaN(p.x) && !isNaN(p.y));
          if (points.length > 0) {
            this.state.setData([...this.state.dataPoints(), ...points]);
          }
          event.target.value = ''; // Reset input
        }
      });
    }
  }

  clearAll() {
    this.state.clearData();
  }
}
