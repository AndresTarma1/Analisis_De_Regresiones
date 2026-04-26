import { Injectable, inject } from '@angular/core';
import { DataPoint, RegressionResult, RegressionType } from '../models/regression.models';
import { StatisticsService } from './statistics.service';

@Injectable({
  providedIn: 'root',
})
export class RegressionService {
  private stats = inject(StatisticsService);

  // 🔵 REGRESIÓN LINEAL
  calculateLinear(data: DataPoint[]): RegressionResult {
    if (data.length < 2) {
      return this.createInvalidResult(RegressionType.LINEAR, 'Se requieren al menos 2 puntos');
    }

    const n = data.length;
    const sumX = this.stats.sumX(data);
    const sumY = this.stats.sumY(data);
    const sumXY = this.stats.sumXY(data);
    const sumX2 = this.stats.sumX2(data);

    const denominator = n * sumX2 - sumX * sumX;

    if (denominator === 0) {
      return this.createInvalidResult(RegressionType.LINEAR, 'División por cero en cálculo lineal');
    }

    const b = (n * sumXY - sumX * sumY) / denominator; // Pendiente (b)
    const meanX = sumX / n;
    const meanY = sumY / n;
    const a = meanY - b * meanX; // Intersección (a) usando promedios

    const predictions = data.map((p) => ({ x: p.x, y: b * p.x + a }));

    return {
      type: RegressionType.LINEAR,
      equation: `y = ${b.toFixed(4)}x + ${a.toFixed(4)}`,
      r2: this.stats.calculateR2(data, predictions),
      mse: this.stats.calculateMSE(data, predictions),
      coefficients: { a, b },
      predictions,
      isValid: true,
    };
  }

  // 🟢 REGRESIÓN EXPONENCIAL (base 10)
  calculateExponential(data: DataPoint[]): RegressionResult {
    // y = a * 10^(bx)
    // log(y) = log(a) + b x

    const logData = data.map((p) => ({
      x: p.x,
      y: p.y > 0 ? Math.log10(p.y) : 0,
    }));

    const linearResult = this.calculateLinear(logData);

    const b = linearResult.coefficients['b'];
    const a = Math.pow(10, linearResult.coefficients['a']); // base 10

    const predictions = data.map((p) => ({
      x: p.x,
      y: a * Math.pow(10, b * p.x),
    }));

    return {
      type: RegressionType.EXPONENTIAL,
      equation: `y = ${a.toFixed(4)} * 10^(${b.toFixed(4)}x)`,
      r2: this.stats.calculateR2(data, predictions),
      mse: this.stats.calculateMSE(data, predictions),
      coefficients: { a, b },
      predictions,
      isValid: true,
    };
  }

  // 🟣 REGRESIÓN POTENCIAL (base 10)
  calculatePotential(data: DataPoint[]): RegressionResult {
    // y = a * x^b
    // log(y) = log(a) + b log(x)

    const logData = data.map((p) => ({
      x: p.x > 0 ? Math.log10(p.x) : 0,
      y: p.y > 0 ? Math.log10(p.y) : 0,
    }));

    const linearResult = this.calculateLinear(logData);

    const b = linearResult.coefficients['b'];
    const a = Math.pow(10, linearResult.coefficients['a']); // base 10

    const predictions = data.map((p) => ({
      x: p.x,
      y: a * Math.pow(p.x, b),
    }));

    return {
      type: RegressionType.POTENTIAL,
      equation: `y = ${a.toFixed(4)} * x^(${b.toFixed(4)})`,
      r2: linearResult.r2, // Utiliza Pearson R2 de los datos transformados
      mse: this.stats.calculateMSE(data, predictions),
      coefficients: { a, b },
      predictions,
      isValid: true,
    };
  }

  // 🔴 RESULTADO INVÁLIDO
  private createInvalidResult(type: RegressionType, message: string): RegressionResult {
    return {
      type,
      equation: 'N/A',
      r2: 0,
      mse: Infinity,
      coefficients: {},
      predictions: [],
      isValid: false,
      message,
    };
  }
}
