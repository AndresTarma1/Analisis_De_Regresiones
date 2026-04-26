import { Injectable, inject } from '@angular/core';
import { AppStateService } from './app-state.service';
import { StatisticsService } from './statistics.service';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, ImageRun, AlignmentType, Table, TableRow, TableCell, BorderStyle } from 'docx';
import { saveAs } from 'file-saver';
import { RegressionResult } from '../models/regression.models';

@Injectable({
  providedIn: 'root'
})
export class ReportService {
  private state = inject(AppStateService);
  private stats = inject(StatisticsService);

  async generateReport(chartBase64: string | null) {
    const dataPoints = this.state.dataPoints();
    const results = this.state.results();
    const bestModel = this.state.bestModel();

    if (dataPoints.length < 2) {
      alert('Se requieren al menos 2 datos para generar un informe.');
      return;
    }

    const doc = new Document({
      sections: [{
        properties: {},
        children: [
          this.createTitle('Informe de Análisis de Regresión Matemática'),
          this.createParagraph(`Fecha de generación: ${new Date().toLocaleDateString()}`),
          this.createHeading('1. Resumen de Modelos', HeadingLevel.HEADING_1),
          this.createModelSummary(results, bestModel),
          this.createHeading('2. Visualización Gráfica', HeadingLevel.HEADING_1),
          ...(chartBase64 ? [this.createChartImage(chartBase64)] : [this.createParagraph('No se pudo cargar la gráfica.')]),
          this.createHeading('3. Datos Originales', HeadingLevel.HEADING_1),
          this.createDataTable(dataPoints),
          this.createHeading('4. Procedimiento Matemático Paso a Paso', HeadingLevel.HEADING_1),
          ...this.createStepByStep(dataPoints, results)
        ]
      }]
    });

    const blob = await Packer.toBlob(doc);
    saveAs(blob, 'Informe_Regresion.docx');
  }

  private createTitle(text: string): Paragraph {
    return new Paragraph({
      text: text,
      heading: HeadingLevel.TITLE,
      alignment: AlignmentType.CENTER,
      spacing: { after: 400 }
    });
  }

  private createHeading(text: string, level: string): Paragraph {
    return new Paragraph({
      text: text,
      heading: level as any,
      spacing: { before: 400, after: 200 }
    });
  }

  private createParagraph(text: string, bold: boolean = false): Paragraph {
    return new Paragraph({
      children: [new TextRun({ text, bold })],
      spacing: { after: 120 }
    });
  }

  private createModelSummary(results: RegressionResult[], bestModel: RegressionResult | null): Paragraph {
    let text = 'Modelos evaluados:\\n';
    results.forEach(res => {
      if (res.isValid) {
        text += `- ${res.type}: ${res.equation} (R² = ${res.r2.toFixed(4)})\\n`;
      } else {
        text += `- ${res.type}: No aplicable (${res.message})\\n`;
      }
    });

    if (bestModel) {
      text += `\\nConclusión: El modelo con el mejor ajuste a los datos es la Regresión ${bestModel.type} (R² = ${bestModel.r2.toFixed(4)}), debido a que presenta el mayor coeficiente de determinación (R²) y el menor Error Cuadrático Medio (MSE = ${bestModel.mse.toFixed(4)}).`;
    }

    // Split text by lines to create proper docx breaks
    const lines = text.split('\\n');
    return new Paragraph({
      children: lines.map(line => new TextRun({ text: line, break: 1 }))
    });
  }

  private createDataTable(dataPoints: any[]): Table {
    return new Table({
      width: { size: 100, type: 'pct' as any },
      rows: [
        new TableRow({
          children: [
            new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'X', bold: true })] })] }),
            new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Y', bold: true })] })] })
          ]
        }),
        ...dataPoints.map(p => new TableRow({
          children: [
            new TableCell({ children: [this.createParagraph(p.x.toString())] }),
            new TableCell({ children: [this.createParagraph(p.y.toString())] })
          ]
        }))
      ]
    });
  }

  private createChartImage(base64: string): Paragraph {
    // chartBase64 usually looks like "data:image/png;base64,iVBORw0KGgo..."
    const base64Data = base64.replace(/^data:image\/(png|jpeg);base64,/, "");
    // create a buffer
    const Uint8ArrayData = Uint8Array.from(atob(base64Data), c => c.charCodeAt(0));
    
    return new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new ImageRun({
          data: Uint8ArrayData,
          transformation: {
            width: 600,
            height: 300
          },
          type: 'png' as any
        })
      ]
    });
  }

  private createStepByStep(dataPoints: any[], results: RegressionResult[]): Paragraph[] {
    const p: Paragraph[] = [];
    
    const stepsLinear = this.stats.getIntermediateSteps(dataPoints);
    p.push(this.createHeading('Regresión Lineal', HeadingLevel.HEADING_2));
    p.push(this.createParagraph(`n = ${stepsLinear.n}`));
    p.push(this.createParagraph(`ΣX = ${stepsLinear.sumX.toFixed(4)}, ΣY = ${stepsLinear.sumY.toFixed(4)}`));
    p.push(this.createParagraph(`ΣX² = ${stepsLinear.sumX2.toFixed(4)}, ΣXY = ${stepsLinear.sumXY.toFixed(4)}`));
    p.push(this.createParagraph(`X̄ = ${stepsLinear.meanX.toFixed(4)}, Ȳ = ${stepsLinear.meanY.toFixed(4)}`));
    
    const resL = results.find(r => r.type === 'Lineal');
    if (resL?.isValid) {
      const b = resL.coefficients['b'];
      const a = resL.coefficients['a'];
      p.push(this.createParagraph(`Fórmula b (pendiente): (nΣXY - ΣXΣY) / (nΣX² - (ΣX)²)`));
      p.push(this.createParagraph(`b = (${stepsLinear.n} * ${stepsLinear.sumXY.toFixed(4)} - ${stepsLinear.sumX.toFixed(4)} * ${stepsLinear.sumY.toFixed(4)}) / (${stepsLinear.n} * ${stepsLinear.sumX2.toFixed(4)} - (${stepsLinear.sumX.toFixed(4)})²) = ${b.toFixed(4)}`));
      p.push(this.createParagraph(`Fórmula a (intersección): Ȳ - bX̄`));
      p.push(this.createParagraph(`a = ${stepsLinear.meanY.toFixed(4)} - (${b.toFixed(4)}) * ${stepsLinear.meanX.toFixed(4)} = ${a.toFixed(4)}`));
      p.push(this.createParagraph(`Ecuación: ${resL.equation}`, true));
      
      const metricsL = this.stats.getMetricsSteps(dataPoints, resL.predictions);
      const pearsonL = this.stats.calculatePearson(stepsLinear);
      p.push(this.createHeading('Errores (Pearson r, R², Syx)', HeadingLevel.HEADING_3));
      const numSxy = stepsLinear.sumY2 - a * stepsLinear.sumY - b * stepsLinear.sumXY;
      const syxL = stepsLinear.n > 2 ? Math.sqrt(Math.max(0, numSxy / (stepsLinear.n - 2))) : 0;
      p.push(this.createParagraph(`Sxy = √[(ΣY² - aΣY - bΣXY) / (n - 2)] = √[(${stepsLinear.sumY2.toFixed(4)} - (${a.toFixed(4)}) * ${stepsLinear.sumY.toFixed(4)} - (${b.toFixed(4)}) * ${stepsLinear.sumXY.toFixed(4)}) / (${stepsLinear.n} - 2)] = ${syxL.toFixed(4)}`));
      
      p.push(this.createParagraph(`r = (nΣXY - ΣXΣY) / √([nΣX² - (ΣX)²][nΣY² - (ΣY)²])`));
      p.push(this.createParagraph(`r = (${stepsLinear.n} * ${stepsLinear.sumXY.toFixed(4)} - ${stepsLinear.sumX.toFixed(4)} * ${stepsLinear.sumY.toFixed(4)}) / √([${stepsLinear.n} * ${stepsLinear.sumX2.toFixed(4)} - (${stepsLinear.sumX.toFixed(4)})²][${stepsLinear.n} * ${stepsLinear.sumY2.toFixed(4)} - (${stepsLinear.sumY.toFixed(4)})²]) = ${pearsonL.r.toFixed(4)}`));
      
      p.push(this.createParagraph(`R² = r² = (${pearsonL.r.toFixed(4)})² = ${pearsonL.r2.toFixed(4)}`));
    }

    const expData = dataPoints.map(p => ({ x: p.x, y: p.y > 0 ? Math.log10(p.y) : 0 }));
    if (expData.length >= 2) {
      const stepsExp = this.stats.getIntermediateSteps(expData);
      p.push(this.createHeading('Regresión Exponencial', HeadingLevel.HEADING_2));
      p.push(this.createParagraph(`Transformación: X' = X, Y' = log(Y)`));
      p.push(this.createParagraph(`n = ${stepsExp.n}`));
      p.push(this.createParagraph(`ΣX' = ${stepsExp.sumX.toFixed(4)}, ΣY' = ${stepsExp.sumY.toFixed(4)}`));
      p.push(this.createParagraph(`Σ(X')² = ${stepsExp.sumX2.toFixed(4)}, ΣX'Y' = ${stepsExp.sumXY.toFixed(4)}`));
      p.push(this.createParagraph(`X̄' = ${stepsExp.meanX.toFixed(4)}, Ȳ' = ${stepsExp.meanY.toFixed(4)}`));
      
      const resE = results.find(r => r.type === 'Exponencial');
      if (resE?.isValid) {
        const b = resE.coefficients['b'];
        const a = resE.coefficients['a'];
        const loga = Math.log10(a);
        
        p.push(this.createParagraph(`b = (${stepsExp.n} * ${stepsExp.sumXY.toFixed(4)} - ${stepsExp.sumX.toFixed(4)} * ${stepsExp.sumY.toFixed(4)}) / (${stepsExp.n} * ${stepsExp.sumX2.toFixed(4)} - (${stepsExp.sumX.toFixed(4)})²) = ${b.toFixed(4)}`));
        p.push(this.createParagraph(`log(a) = Ȳ' - bX̄'`));
        p.push(this.createParagraph(`log(a) = ${stepsExp.meanY.toFixed(4)} - (${b.toFixed(4)}) * ${stepsExp.meanX.toFixed(4)} = ${loga.toFixed(4)}`));
        p.push(this.createParagraph(`a = 10^(${loga.toFixed(4)}) = ${a.toFixed(4)}`));
        p.push(this.createParagraph(`Ecuación: ${resE.equation}`, true));
        
        const metricsE = this.stats.getMetricsSteps(dataPoints, resE.predictions);
        const pearsonE = this.stats.calculatePearson(stepsExp);
        p.push(this.createHeading('Errores (Pearson r, R², Syx)', HeadingLevel.HEADING_3));
        const interceptE = Math.log10(a);
        const numSxy = stepsExp.sumY2 - interceptE * stepsExp.sumY - b * stepsExp.sumXY;
        const syxE = stepsExp.n > 2 ? Math.sqrt(Math.max(0, numSxy / (stepsExp.n - 2))) : 0;
        p.push(this.createParagraph(`Sxy = √[(Σ(Y')² - log(a)ΣY' - bΣX'Y') / (n - 2)] = √[(${stepsExp.sumY2.toFixed(4)} - (${interceptE.toFixed(4)}) * ${stepsExp.sumY.toFixed(4)} - (${b.toFixed(4)}) * ${stepsExp.sumXY.toFixed(4)}) / (${stepsExp.n} - 2)] = ${syxE.toFixed(4)}`));
        
        p.push(this.createParagraph(`r = (nΣX'Y' - ΣX'ΣY') / √([nΣ(X')² - (ΣX')²][nΣ(Y')² - (ΣY')²])`));
        p.push(this.createParagraph(`r = (${stepsExp.n} * ${stepsExp.sumXY.toFixed(4)} - ${stepsExp.sumX.toFixed(4)} * ${stepsExp.sumY.toFixed(4)}) / √([${stepsExp.n} * ${stepsExp.sumX2.toFixed(4)} - (${stepsExp.sumX.toFixed(4)})²][${stepsExp.n} * ${stepsExp.sumY2.toFixed(4)} - (${stepsExp.sumY.toFixed(4)})²]) = ${pearsonE.r.toFixed(4)}`));
        
        p.push(this.createParagraph(`R² = r² = (${pearsonE.r.toFixed(4)})² = ${pearsonE.r2.toFixed(4)}`));
      }
    }

    const potData = dataPoints.map(p => ({ x: p.x > 0 ? Math.log10(p.x) : 0, y: p.y > 0 ? Math.log10(p.y) : 0 }));
    if (potData.length >= 2) {
      const stepsPot = this.stats.getIntermediateSteps(potData);
      p.push(this.createHeading('Regresión Potencial', HeadingLevel.HEADING_2));
      p.push(this.createParagraph(`Transformación: X' = log(X), Y' = log(Y)`));
      p.push(this.createParagraph(`n = ${stepsPot.n}`));
      p.push(this.createParagraph(`ΣX' = ${stepsPot.sumX.toFixed(4)}, ΣY' = ${stepsPot.sumY.toFixed(4)}`));
      p.push(this.createParagraph(`Σ(X')² = ${stepsPot.sumX2.toFixed(4)}, ΣX'Y' = ${stepsPot.sumXY.toFixed(4)}`));
      p.push(this.createParagraph(`X̄' = ${stepsPot.meanX.toFixed(4)}, Ȳ' = ${stepsPot.meanY.toFixed(4)}`));
      
      const resP = results.find(r => r.type === 'Potencial');
      if (resP?.isValid) {
        const b = resP.coefficients['b'];
        const a = resP.coefficients['a'];
        const loga = Math.log10(a);
        
        p.push(this.createParagraph(`b = (${stepsPot.n} * ${stepsPot.sumXY.toFixed(4)} - ${stepsPot.sumX.toFixed(4)} * ${stepsPot.sumY.toFixed(4)}) / (${stepsPot.n} * ${stepsPot.sumX2.toFixed(4)} - (${stepsPot.sumX.toFixed(4)})²) = ${b.toFixed(4)}`));
        p.push(this.createParagraph(`log(a) = Ȳ' - bX̄'`));
        p.push(this.createParagraph(`log(a) = ${stepsPot.meanY.toFixed(4)} - (${b.toFixed(4)}) * ${stepsPot.meanX.toFixed(4)} = ${loga.toFixed(4)}`));
        p.push(this.createParagraph(`a = 10^(${loga.toFixed(4)}) = ${a.toFixed(4)}`));
        p.push(this.createParagraph(`Ecuación: ${resP.equation}`, true));
        
        const metricsP = this.stats.getMetricsSteps(dataPoints, resP.predictions);
        const pearsonP = this.stats.calculatePearson(stepsPot);
        p.push(this.createHeading('Errores (Pearson r, R², Syx)', HeadingLevel.HEADING_3));
        const interceptP = Math.log10(a);
        const numSxy = stepsPot.sumY2 - interceptP * stepsPot.sumY - b * stepsPot.sumXY;
        const syxP = stepsPot.n > 2 ? Math.sqrt(Math.max(0, numSxy / (stepsPot.n - 2))) : 0;
        p.push(this.createParagraph(`Sxy = √[(Σ(Y')² - log(a)ΣY' - bΣX'Y') / (n - 2)] = √[(${stepsPot.sumY2.toFixed(4)} - (${interceptP.toFixed(4)}) * ${stepsPot.sumY.toFixed(4)} - (${b.toFixed(4)}) * ${stepsPot.sumXY.toFixed(4)}) / (${stepsPot.n} - 2)] = ${syxP.toFixed(4)}`));
        
        p.push(this.createParagraph(`r = (nΣX'Y' - ΣX'ΣY') / √([nΣ(X')² - (ΣX')²][nΣ(Y')² - (ΣY')²])`));
        p.push(this.createParagraph(`r = (${stepsPot.n} * ${stepsPot.sumXY.toFixed(4)} - ${stepsPot.sumX.toFixed(4)} * ${stepsPot.sumY.toFixed(4)}) / √([${stepsPot.n} * ${stepsPot.sumX2.toFixed(4)} - (${stepsPot.sumX.toFixed(4)})²][${stepsPot.n} * ${stepsPot.sumY2.toFixed(4)} - (${stepsPot.sumY.toFixed(4)})²]) = ${pearsonP.r.toFixed(4)}`));
        
        p.push(this.createParagraph(`R² = r² = (${pearsonP.r.toFixed(4)})² = ${pearsonP.r2.toFixed(4)}`));
      }
    }

    return p;
  }
}
