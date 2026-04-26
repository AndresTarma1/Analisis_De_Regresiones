import { Injectable } from '@angular/core';
import { DataPoint } from '../models/regression.models';

@Injectable({
  providedIn: 'root'
})
export class StatisticsService {
  
  sumX(data: DataPoint[]): number {
    return data.reduce((sum, p) => sum + p.x, 0);
  }

  sumY(data: DataPoint[]): number {
    return data.reduce((sum, p) => sum + p.y, 0);
  }

  sumXY(data: DataPoint[]): number {
    return data.reduce((sum, p) => sum + p.x * p.y, 0);
  }

  sumX2(data: DataPoint[]): number {
    return data.reduce((sum, p) => sum + p.x * p.x, 0);
  }

  sumY2(data: DataPoint[]): number {
    return data.reduce((sum, p) => sum + p.y * p.y, 0);
  }

  meanX(data: DataPoint[]): number {
    return this.sumX(data) / data.length;
  }

  meanY(data: DataPoint[]): number {
    return this.sumY(data) / data.length;
  }

  calculateR2(actual: DataPoint[], predicted: DataPoint[]): number {
    const meanY = this.meanY(actual);
    const ssRes = actual.reduce((sum, p, i) => sum + Math.pow(p.y - predicted[i].y, 2), 0);
    const ssTot = actual.reduce((sum, p) => sum + Math.pow(p.y - meanY, 2), 0);
    
    if (ssTot === 0) return 1;
    return 1 - (ssRes / ssTot);
  }

  calculateMSE(actual: DataPoint[], predicted: DataPoint[]): number {
    const ssRes = actual.reduce((sum, p, i) => sum + Math.pow(p.y - predicted[i].y, 2), 0);
    return ssRes / actual.length;
  }

  getMetricsSteps(actual: DataPoint[], predicted: DataPoint[]) {
    const n = actual.length;
    const meanY = this.meanY(actual);
    const ssRes = actual.reduce((sum, p, i) => sum + Math.pow(p.y - predicted[i].y, 2), 0);
    const ssTot = actual.reduce((sum, p) => sum + Math.pow(p.y - meanY, 2), 0);
    const r2 = ssTot === 0 ? 1 : 1 - (ssRes / ssTot);
    const mse = ssRes / n;
    const r = Math.sqrt(Math.max(0, r2));

    return { n, meanY, ssRes, ssTot, r2, mse, r };
  }

  getIntermediateSteps(data: DataPoint[]) {
    const n = data.length;
    return {
      n,
      sumX: this.sumX(data),
      sumY: this.sumY(data),
      sumXY: this.sumXY(data),
      sumX2: this.sumX2(data),
      sumY2: this.sumY2(data),
      meanX: this.meanX(data),
      meanY: this.meanY(data)
    };
  }

  calculatePearson(steps: any) {
    const n = steps.n;
    const num = n * steps.sumXY - steps.sumX * steps.sumY;
    const denomX = n * steps.sumX2 - Math.pow(steps.sumX, 2);
    const denomY = n * steps.sumY2 - Math.pow(steps.sumY, 2);
    const denom = Math.sqrt(Math.max(0, denomX * denomY));
    const r = denom === 0 ? 0 : num / denom;
    return { r, r2: r * r, num, denomX, denomY, denom };
  }
}
