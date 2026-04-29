import { Injectable, inject } from '@angular/core';
import { AppStateService } from './app-state.service';
import { StatisticsService } from './statistics.service';
import {
  Document, Packer, Paragraph, TextRun, HeadingLevel, ImageRun,
  AlignmentType, Table, TableRow, TableCell, BorderStyle,
  WidthType, ShadingType, PageOrientation, Header, Footer,
  PageNumber, NumberFormat
} from 'docx';
import { saveAs } from 'file-saver';
import { RegressionResult, DataPoint } from '../models/regression.models';

// ─── Design tokens ────────────────────────────────────────────
const C = {
  primary:      '4F46E5',
  primaryDark:  '3730A3',
  accent:       '06B6D4',
  success:      '10B981',
  warn:         'F59E0B',
  danger:       'EF4444',
  headerText:   'FFFFFF',
  darkText:     '1F2937',
  mutedText:    '6B7280',
  border:       'E5E7EB',
  rowAlt:       'F9FAFB',
  rowHeader:    'EEF2FF',
};

const FONT = 'Calibri';

@Injectable({ providedIn: 'root' })
export class ReportService {
  private state = inject(AppStateService);
  private stats  = inject(StatisticsService);

  // ─── Public entry point ─────────────────────────────────────
  async generateReport(chartBase64: string | null) {
    const data      = this.state.dataPoints();
    const results   = this.state.results();
    const bestModel = this.state.bestModel();

    if (data.length < 2) {
      alert('Se requieren al menos 2 datos para generar un informe.');
      return;
    }

    const doc = new Document({
      numbering: { config: [] },
      styles: {
        default: {
          document: {
            run: { font: FONT, size: 22, color: C.darkText }
          }
        }
      },
      sections: [{
        properties: {},
        headers: { default: this.buildHeader() },
        footers: { default: this.buildFooter() },
        children: [
          // 0. Cover
          ...this.buildCover(data.length, bestModel),
          // 1. Summary table
          this.h1('1. Resumen de Modelos'),
          this.buildSummaryTable(results, bestModel),
          this.spacer(),
          // 2. Chart
          this.h1('2. Visualización Gráfica'),
          ...(chartBase64 ? [this.buildChart(chartBase64)] : [this.p('Gráfica no disponible.')]),
          this.spacer(),
          // 3. Data table
          this.h1('3. Datos Originales'),
          this.buildDataTable(data),
          this.spacer(),
          // 4. Step-by-step
          this.h1('4. Procedimiento Matemático'),
          ...this.buildLinearSection(data, results),
          ...this.buildExpSection(data, results),
          ...this.buildPotSection(data, results),
          // 5. Conclusion
          this.h1('5. Conclusión'),
          ...this.buildConclusion(bestModel),
        ]
      }]
    });

    const blob = await Packer.toBlob(doc);
    saveAs(blob, `Informe_Regresion_${new Date().toLocaleDateString('es').replace(/\//g,'-')}.docx`);
  }

  // ─── Header / Footer ────────────────────────────────────────

  private buildHeader(): Header {
    return new Header({
      children: [
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          borders: this.noBorders(),
          rows: [new TableRow({ children: [
            new TableCell({
              borders: this.noBorders(),
              shading: { type: ShadingType.SOLID, color: C.primary },
              children: [new Paragraph({
                children: [new TextRun({ text: 'Análisis de Regresiones Matemáticas', color: C.headerText, bold: true, font: FONT, size: 20 })]
              })]
            }),
            new TableCell({
              borders: this.noBorders(),
              shading: { type: ShadingType.SOLID, color: C.primary },
              children: [new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [new TextRun({ text: new Date().toLocaleDateString('es'), color: C.headerText, font: FONT, size: 18 })]
              })]
            })
          ]})]
        })
      ]
    });
  }

  private buildFooter(): Footer {
    return new Footer({
      children: [new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({ text: 'Página ', font: FONT, size: 18, color: C.mutedText }),
          new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 18, color: C.mutedText }),
          new TextRun({ text: ' de ', font: FONT, size: 18, color: C.mutedText }),
          new TextRun({ children: [PageNumber.TOTAL_PAGES], font: FONT, size: 18, color: C.mutedText }),
        ]
      })]
    });
  }

  // ─── Cover ──────────────────────────────────────────────────

  private buildCover(n: number, best: RegressionResult | null): Paragraph[] {
    const line = (text: string, size = 22, bold = false, color = C.darkText) =>
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 160 },
        children: [new TextRun({ text, font: FONT, size, bold, color })]
      });

    return [
      new Paragraph({ spacing: { after: 800 }, children: [] }),
      line('INFORME DE ANÁLISIS DE REGRESIÓN', 52, true, C.primary),
      line('Matemática Estadística Aplicada', 28, false, C.mutedText),
      new Paragraph({ spacing: { after: 400 }, children: [] }),
      this.dividerLine(),
      new Paragraph({ spacing: { after: 240 }, children: [] }),
      line(`Total de puntos analizados: ${n}`, 24),
      best ? line(`Mejor modelo: Regresión ${best.type}  (R² = ${(best.r2 * 100).toFixed(2)}%)`, 24) : new Paragraph({children:[]}),
      line(`Fecha: ${new Date().toLocaleDateString('es', { day:'2-digit', month:'long', year:'numeric' })}`, 22, false, C.mutedText),
      new Paragraph({ pageBreakBefore: true, children: [] }),
    ];
  }

  private dividerLine(): Paragraph {
    return new Paragraph({
      border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: C.primary, space: 0 } },
      children: []
    });
  }

  // ─── Summary table ──────────────────────────────────────────

  private buildSummaryTable(results: RegressionResult[], best: RegressionResult | null): Table {
    const hdrCell = (text: string) => new TableCell({
      shading: { type: ShadingType.SOLID, color: C.primary },
      borders: this.thinBorders(C.primary),
      children: [new Paragraph({ alignment: 'center' as any, children: [new TextRun({ text, bold: true, color: C.headerText, font: FONT, size: 20 })] })]
    });

    const cell = (text: string, bold = false, align: 'left' | 'center' | 'right' = 'left', shade?: string) => new TableCell({
      shading: shade ? { type: ShadingType.SOLID, color: shade } : undefined,
      borders: this.thinBorders(C.border),
      children: [new Paragraph({ alignment: align, children: [new TextRun({ text, bold, font: FONT, size: 20, color: C.darkText })] })]
    });

    const rows: TableRow[] = [
      new TableRow({ tableHeader: true, children: [
        hdrCell('Modelo'), hdrCell('Ecuación'), hdrCell('R²'), hdrCell('MSE'), hdrCell('Estado')
      ]})
    ];

    results.forEach((r, i) => {
      const isBest = r.type === best?.type;
      const shade = isBest ? 'F0FDF4' : (i % 2 === 0 ? C.rowAlt : 'FFFFFF');
      rows.push(new TableRow({ children: [
        cell(r.type, isBest, 'left', shade),
        cell(r.isValid ? r.equation : 'N/A', false, 'left', shade),
        cell(r.isValid ? r.r2.toFixed(4) : '-', false, 'center', shade),
        cell(r.isValid ? r.mse.toFixed(4) : '-', false, 'center', shade),
        cell(isBest ? '★ Mejor' : (r.isValid ? 'Válido' : 'No válido'), isBest, 'center', shade),
      ]}));
    });

    return new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows });
  }

  // ─── Data table ─────────────────────────────────────────────

  private buildDataTable(data: DataPoint[]): Table {
    const hdrCell = (t: string) => new TableCell({
      shading: { type: ShadingType.SOLID, color: C.primaryDark },
      borders: this.thinBorders(C.primaryDark),
      children: [new Paragraph({ alignment: 'center' as any, children: [new TextRun({ text: t, bold: true, color: C.headerText, font: FONT, size: 20 })] })]
    });

    const valCell = (t: string, alt: boolean) => new TableCell({
      shading: { type: ShadingType.SOLID, color: alt ? C.rowAlt : 'FFFFFF' },
      borders: this.thinBorders(C.border),
      children: [new Paragraph({ alignment: 'center', children: [new TextRun({ text: t, font: FONT, size: 20 })] })]
    });

    return new Table({
      width: { size: 40, type: WidthType.PERCENTAGE },
      rows: [
        new TableRow({ tableHeader: true, children: [hdrCell('#'), hdrCell('X'), hdrCell('Y')] }),
        ...data.map((p, i) => new TableRow({ children: [
          valCell((i + 1).toString(), i % 2 !== 0),
          valCell(p.x.toString(), i % 2 !== 0),
          valCell(p.y.toString(), i % 2 !== 0),
        ]}))
      ]
    });
  }

  // ─── Chart ──────────────────────────────────────────────────

  private buildChart(base64: string): Paragraph {
    const raw  = base64.replace(/^data:image\/(png|jpeg);base64,/, '');
    const data = Uint8Array.from(atob(raw), c => c.charCodeAt(0));
    return new Paragraph({
      alignment: 'center' as any,
      spacing: { after: 200 },
      children: [new ImageRun({ data, transformation: { width: 580, height: 320 }, type: 'png' as never })]
    });
  }

  // ─── Step-by-step sections ───────────────────────────────────

  private buildLinearSection(data: DataPoint[], results: RegressionResult[]): (Paragraph | Table)[] {
    const ps: (Paragraph | Table)[] = [];
    const s = this.stats.getIntermediateSteps(data);
    const res = results.find(r => r.type === 'Lineal');

    ps.push(this.h2('4.1 Regresión Lineal  (y = bx + a)'));
    ps.push(this.p('Modelo: y = a + bx  — No requiere transformación de variables.'));
    ps.push(this.buildSummationTable('Original', s));
    this.spacer();

    if (res?.isValid) {
      const b = res.coefficients['b'];
      const a = res.coefficients['a'];
      const pear = this.stats.calculatePearson(s);
      const numSxy = s.sumY2 - a * s.sumY - b * s.sumXY;
      const syx = s.n > 2 ? Math.sqrt(Math.max(0, numSxy / (s.n - 2))) : 0;

      ps.push(this.h3('Cálculo de coeficientes'));
      ps.push(this.formulaTable([
        ['Fórmula b (pendiente)', 'b = (nΣXY − ΣXΣY) / (nΣX² − (ΣX)²)'],
        ['Sustitución', `b = (${s.n}·${s.sumXY.toFixed(4)} − ${s.sumX.toFixed(4)}·${s.sumY.toFixed(4)}) / (${s.n}·${s.sumX2.toFixed(4)} − (${s.sumX.toFixed(4)})²) = ${b.toFixed(4)}`],
        ['Fórmula a (intercepción)', 'a = Ȳ − b·X̄'],
        ['Sustitución', `a = ${s.meanY.toFixed(4)} − (${b.toFixed(4)})·${s.meanX.toFixed(4)} = ${a.toFixed(4)}`],
        ['Ecuación final', res.equation],
      ]));
      ps.push(this.h3('Métricas de error'));
      ps.push(this.formulaTable([
        ['Error estándar (Sxy)', `Sxy = √[(ΣY² − aΣY − bΣXY)/(n−2)]`],
        ['Resultado Sxy', `Sxy = ${syx.toFixed(4)}`],
        ['Pearson r', `r = ${pear.r.toFixed(4)}`],
        ['Determinación R²', `R² = r² = ${pear.r2.toFixed(4)}`],
      ]));
    }
    ps.push(this.spacer());
    return ps;
  }

  private buildExpSection(data: DataPoint[], results: RegressionResult[]): (Paragraph | Table)[] {
    const ps: (Paragraph | Table)[] = [];
    const expData = data.map(p => ({ x: p.x, y: p.y > 0 ? Math.log(p.y) : 0 }));
    const s = this.stats.getIntermediateSteps(expData);
    const res = results.find(r => r.type === 'Exponencial');

    ps.push(this.h2('4.2 Regresión Exponencial  (y = a·eᵇˣ)'));
    ps.push(this.p('Transformación aplicada: X\' = X,  Y\' = ln(Y)'));
    ps.push(this.buildSummationTable('Transformada', s));

    if (res?.isValid) {
      const b = res.coefficients['b'];
      const a = res.coefficients['a'];
      const lna = Math.log(a);
      const pear = this.stats.calculatePearson(s);
      const numSxy = s.sumY2 - lna * s.sumY - b * s.sumXY;
      const syx = s.n > 2 ? Math.sqrt(Math.max(0, numSxy / (s.n - 2))) : 0;

      ps.push(this.h3('Cálculo de coeficientes'));
      ps.push(this.formulaTable([
        ['Fórmula b', 'b = (nΣX\'Y\' − ΣX\'ΣY\') / (nΣ(X\')² − (ΣX\')²)'],
        ['Resultado b', `b = ${b.toFixed(4)}`],
        ['ln(a) = Ȳ\' − b·X̄\'', `ln(a) = ${s.meanY.toFixed(4)} − (${b.toFixed(4)})·${s.meanX.toFixed(4)} = ${lna.toFixed(4)}`],
        ['a = e^(ln a)', `a = e^(${lna.toFixed(4)}) = ${a.toFixed(4)}`],
        ['Ecuación final', res.equation],
      ]));
      ps.push(this.h3('Métricas de error'));
      ps.push(this.formulaTable([
        ['Sxy', `Sxy = √[(Σ(Y\')² − ln(a)ΣY\' − bΣX\'Y\')/(n−2)] = ${syx.toFixed(4)}`],
        ['Pearson r', `r = ${pear.r.toFixed(4)}`],
        ['R²', `R² = r² = ${pear.r2.toFixed(4)}`],
      ]));
    }
    ps.push(this.spacer());
    return ps;
  }

  private buildPotSection(data: DataPoint[], results: RegressionResult[]): (Paragraph | Table)[] {
    const ps: (Paragraph | Table)[] = [];
    const potData = data.map(p => ({ x: p.x > 0 ? Math.log10(p.x) : 0, y: p.y > 0 ? Math.log10(p.y) : 0 }));
    const s = this.stats.getIntermediateSteps(potData);
    const res = results.find(r => r.type === 'Potencial');

    ps.push(this.h2('4.3 Regresión Potencial  (y = a·xᵇ)'));
    ps.push(this.p('Transformación aplicada: X\' = log(X),  Y\' = log(Y)'));
    ps.push(this.buildSummationTable('Transformada', s));

    if (res?.isValid) {
      const b = res.coefficients['b'];
      const a = res.coefficients['a'];
      const loga = Math.log10(a);
      const pear = this.stats.calculatePearson(s);
      const numSxy = s.sumY2 - loga * s.sumY - b * s.sumXY;
      const syx = s.n > 2 ? Math.sqrt(Math.max(0, numSxy / (s.n - 2))) : 0;

      ps.push(this.h3('Cálculo de coeficientes'));
      ps.push(this.formulaTable([
        ['Fórmula b', 'b = (nΣX\'Y\' − ΣX\'ΣY\') / (nΣ(X\')² − (ΣX\')²)'],
        ['Resultado b', `b = ${b.toFixed(4)}`],
        ['log(a) = Ȳ\' − b·X̄\'', `log(a) = ${s.meanY.toFixed(4)} − (${b.toFixed(4)})·${s.meanX.toFixed(4)} = ${loga.toFixed(4)}`],
        ['a = 10^(log a)', `a = 10^(${loga.toFixed(4)}) = ${a.toFixed(4)}`],
        ['Ecuación final', res.equation],
      ]));
      ps.push(this.h3('Métricas de error'));
      ps.push(this.formulaTable([
        ['Sxy', `Sxy = √[(Σ(Y\')² − log(a)ΣY\' − bΣX\'Y\')/(n−2)] = ${syx.toFixed(4)}`],
        ['Pearson r', `r = ${pear.r.toFixed(4)}`],
        ['R²', `R² = r² = ${pear.r2.toFixed(4)}`],
      ]));
    }
    ps.push(this.spacer());
    return ps;
  }

  // ─── Conclusion ─────────────────────────────────────────────

  private buildConclusion(best: RegressionResult | null): (Paragraph | Table)[] {
    if (!best) return [this.p('No se pudo determinar un modelo óptimo.')];

    const quality = best.r2 > 0.9 ? 'excelente' : best.r2 > 0.7 ? 'bueno' : 'moderado';
    const explains = (best.r2 * 100).toFixed(2);

    return [
      this.p(`El modelo de Regresión ${best.type} es el más adecuado para los datos analizados, presentando los siguientes indicadores:`),
      this.formulaTable([
        ['Ecuación', best.equation],
        ['Coeficiente de Determinación (R²)', best.r2.toFixed(6)],
        ['Error Cuadrático Medio (MSE)', best.mse.toFixed(6)],
        ['Calidad del ajuste', `${quality.charAt(0).toUpperCase() + quality.slice(1)} — explica el ${explains}% de la variabilidad`],
      ]),
      this.spacer(),
      this.p(`Con un ajuste ${quality}, la ecuación "${best.equation}" puede utilizarse para realizar predicciones dentro del rango de los datos observados.`),
    ];
  }

  // ─── Reusable table builders ─────────────────────────────────

  private buildSummationTable(label: string, s: ReturnType<StatisticsService['getIntermediateSteps']>): Table {
    const hdrCell = (t: string) => new TableCell({
      shading: { type: ShadingType.SOLID, color: C.rowHeader },
      borders: this.thinBorders(C.primary),
      children: [new Paragraph({ alignment: 'center', children: [new TextRun({ text: t, bold: true, font: FONT, size: 20, color: C.primaryDark })] })]
    });
    const valCell = (t: string) => new TableCell({
      borders: this.thinBorders(C.border),
      children: [new Paragraph({ alignment: 'center', children: [new TextRun({ text: t, font: FONT, size: 20, color: C.darkText })] })]
    });

    return new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [
        new TableRow({ tableHeader: true, children: ['n', 'ΣX', 'ΣY', 'ΣXY', 'ΣX²', 'ΣY²', 'X̄', 'Ȳ'].map(hdrCell) }),
        new TableRow({ children: [
          valCell(s.n.toString()),
          valCell(s.sumX.toFixed(4)),
          valCell(s.sumY.toFixed(4)),
          valCell(s.sumXY.toFixed(4)),
          valCell(s.sumX2.toFixed(4)),
          valCell(s.sumY2.toFixed(4)),
          valCell(s.meanX.toFixed(4)),
          valCell(s.meanY.toFixed(4)),
        ]})
      ]
    });
  }

  private formulaTable(rows: [string, string][]): Table {
    const labelCell = (t: string) => new TableCell({
      width: { size: 35, type: WidthType.PERCENTAGE },
      shading: { type: ShadingType.SOLID, color: C.rowHeader },
      borders: this.thinBorders(C.border),
      children: [new Paragraph({ children: [new TextRun({ text: t, bold: true, font: FONT, size: 20, color: C.primaryDark })] })]
    });
    const valueCell = (t: string) => new TableCell({
      width: { size: 65, type: WidthType.PERCENTAGE },
      borders: this.thinBorders(C.border),
      children: [new Paragraph({ children: [new TextRun({ text: t, font: FONT, size: 20, color: C.darkText })] })]
    });

    return new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: rows.map(([l, v]) => new TableRow({ children: [labelCell(l), valueCell(v)] }))
    });
  }

  // ─── Typography helpers ──────────────────────────────────────

  private h1(text: string): Paragraph {
    return new Paragraph({
      spacing: { before: 480, after: 200 },
      border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: C.primary, space: 4 } },
      children: [new TextRun({ text, bold: true, font: FONT, size: 32, color: C.primary })]
    });
  }

  private h2(text: string): Paragraph {
    return new Paragraph({
      spacing: { before: 360, after: 160 },
      children: [new TextRun({ text, bold: true, font: FONT, size: 26, color: C.primaryDark })]
    });
  }

  private h3(text: string): Paragraph {
    return new Paragraph({
      spacing: { before: 240, after: 120 },
      children: [new TextRun({ text, bold: true, font: FONT, size: 22, color: C.mutedText })]
    });
  }

  private p(text: string, bold = false): Paragraph {
    return new Paragraph({
      spacing: { after: 120 },
      children: [new TextRun({ text, bold, font: FONT, size: 20, color: C.darkText })]
    });
  }

  private spacer(): Paragraph {
    return new Paragraph({ spacing: { after: 200 }, children: [] });
  }

  // ─── Border helpers ──────────────────────────────────────────

  private thinBorders(color: string) {
    const b = { style: BorderStyle.SINGLE, size: 4, color };
    return { top: b, bottom: b, left: b, right: b };
  }

  private noBorders() {
    const n = { style: BorderStyle.NIL, size: 0, color: 'FFFFFF' };
    return { top: n, bottom: n, left: n, right: n };
  }
}
