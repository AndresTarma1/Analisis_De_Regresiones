# Aplicación de Análisis de Regresiones

Esta aplicación permite realizar análisis de regresión (Lineal, Exponencial y Potencial) sobre conjuntos de datos bidimensionales (X, Y).

## Características

- **Ingreso de Datos**: Manual o vía archivos CSV.
- **Modelos Matemáticos**:
  - Regresión Lineal: $y = mx + b$
  - Regresión Exponencial: $y = a e^{bx}$
  - Regresión Potencial: $y = a x^b$
- **Métricas de Rendimiento**: Cálculo de $R^2$ (Coeficiente de determinación) y MSE (Error Cuadrático Medio).
- **Visualización**: Gráficas interactivas con Chart.js.
- **Recomendación Inteligente**: El sistema sugiere el mejor modelo basado en el ajuste estadístico.

## Requisitos

- Node.js (v18 o superior)
- Angular CLI

## Ejecución

1. Instala las dependencias:
   ```bash
   npm install
   ```

2. Inicia el servidor de desarrollo:
   ```bash
   npm start
   ```

3. Abre tu navegador en `http://localhost:4200`

## Datos de Prueba

En la carpeta `data/` encontrarás archivos CSV de ejemplo para probar los diferentes modelos.
