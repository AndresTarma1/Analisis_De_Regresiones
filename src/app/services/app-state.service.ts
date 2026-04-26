import { Injectable, signal, computed, inject } from '@angular/core';
import { DataPoint, RegressionResult } from '../models/regression.models';
import { RegressionService } from './regression.service';

@Injectable({
  providedIn: 'root'
})
export class AppStateService {
  private regressionService = inject(RegressionService);

  // State
  dataPoints = signal<DataPoint[]>([]);
  
  // Computed Results
  results = computed<RegressionResult[]>(() => {
    const data = this.dataPoints();
    if (data.length < 2) return [];

    return [
      this.regressionService.calculateLinear(data),
      this.regressionService.calculateExponential(data),
      this.regressionService.calculatePotential(data)
    ];
  });

  bestModel = computed<RegressionResult | null>(() => {
    const validResults = this.results().filter(r => r.isValid);
    if (validResults.length === 0) return null;

    return validResults.reduce((best, current) => 
      current.r2 > best.r2 ? current : best
    );
  });

  // Actions
  setData(data: DataPoint[]) {
    this.dataPoints.set(data);
  }

  addDataPoint(point: DataPoint) {
    this.dataPoints.update(points => [...points, point]);
  }

  removeDataPoint(index: number) {
    this.dataPoints.update(points => points.filter((_, i) => i !== index));
  }

  clearData() {
    this.dataPoints.set([]);
  }
}
