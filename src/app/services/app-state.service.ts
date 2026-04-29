import { RegressionService } from './regression.service';
import { HistoryService } from './history.service';
import { DataPoint, RegressionResult } from '../models/regression.models';
import { computed, effect, inject, Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class AppStateService {
  private regressionService = inject(RegressionService);
  private historyService = inject(HistoryService);

  private readonly AUTO_SAVE_KEY = 'regression_auto_save';

  // State
  dataPoints = signal<DataPoint[]>(this.loadAutoSave());

  constructor() {
    // Auto-save data points whenever they change
    effect(() => {
      localStorage.setItem(this.AUTO_SAVE_KEY, JSON.stringify(this.dataPoints()));
    });
  }
  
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

  // History Actions
  saveToHistory(name?: string) {
    this.historyService.saveState(this.dataPoints(), name);
  }

  loadFromHistory(data: DataPoint[]) {
    this.dataPoints.set([...data]);
  }

  private loadAutoSave(): DataPoint[] {
    const saved = localStorage.getItem(this.AUTO_SAVE_KEY);
    if (!saved) return [];
    try {
      return JSON.parse(saved);
    } catch {
      return [];
    }
  }
}
