export interface DataPoint {
  x: number;
  y: number;
}

export enum RegressionType {
  LINEAR = 'Lineal',
  EXPONENTIAL = 'Exponencial',
  POTENTIAL = 'Potencial'
}

export interface RegressionResult {
  type: RegressionType;
  equation: string;
  r2: number;
  mse: number;
  coefficients: { [key: string]: number };
  predictions: DataPoint[];
  isValid: boolean;
  message?: string;
}
