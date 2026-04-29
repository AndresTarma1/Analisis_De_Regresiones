import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { AppStateService } from '../../services/app-state.service';
import { HistoryService, HistoryEntry } from '../../services/history.service';

@Component({
  selector: 'app-history',
  imports: [CommonModule, MatButtonModule, MatIconModule, MatTooltipModule],
  template: `
    <div class="history-wrap">

      <!-- Page header -->
      <div class="page-header">
        <div class="page-header-left">
          <div class="page-icon">
            <mat-icon>history</mat-icon>
          </div>
          <div>
            <h2 class="page-title">Historial de Análisis</h2>
            <p class="page-subtitle">Guarda, restaura y gestiona tus sesiones de trabajo</p>
          </div>
        </div>
        <button
          mat-flat-button
          class="save-btn"
          (click)="saveCurrent()"
          [disabled]="state.dataPoints().length < 2"
          matTooltip="Guardar el análisis actual con un nombre personalizado"
          aria-label="Guardar análisis actual"
        >
          <mat-icon>save</mat-icon>
          Guardar análisis actual
        </button>
      </div>

      <!-- Stats strip -->
      @if (historyService.history().length > 0) {
        <div class="stats-strip">
          <div class="stat">
            <span class="stat-val">{{ historyService.history().length }}</span>
            <span class="stat-label">Análisis guardados</span>
          </div>
          <div class="stat-div"></div>
          <div class="stat">
            <span class="stat-val">{{ totalPoints() }}</span>
            <span class="stat-label">Puntos en total</span>
          </div>
          <div class="stat-div"></div>
          <div class="stat">
            <span class="stat-val">{{ newestDate() }}</span>
            <span class="stat-label">Último guardado</span>
          </div>
        </div>
      }

      <!-- Empty state -->
      @if (historyService.history().length === 0) {
        <div class="empty-state" role="status">
          <div class="empty-icon">
            <mat-icon>history_toggle_off</mat-icon>
          </div>
          <h3 class="empty-title">Sin historial guardado</h3>
          <p class="empty-text">Cuando guardes un análisis, aparecerá aquí. Puedes retomarlo en cualquier momento.</p>
        </div>
      } @else {
        <!-- List -->
        <div class="entry-list" role="list" aria-label="Lista de análisis guardados">
          @for (entry of historyService.history(); track entry.id; let i = $index) {
            <div class="entry-card" role="listitem">
              <div class="entry-index" aria-hidden="true">{{ i + 1 }}</div>

              <div class="entry-info">
                <p class="entry-name">{{ entry.name }}</p>
                <div class="entry-meta">
                  <span class="meta-chip">
                    <mat-icon>scatter_plot</mat-icon>
                    {{ entry.data.length }} puntos
                  </span>
                  <span class="meta-chip">
                    <mat-icon>schedule</mat-icon>
                    {{ entry.timestamp | date:'dd/MM/yyyy · HH:mm' }}
                  </span>
                </div>
              </div>

              <div class="entry-actions">
                <button
                  mat-icon-button
                  class="action-btn edit"
                  (click)="editName(entry)"
                  matTooltip="Cambiar nombre"
                  aria-label="Cambiar nombre del análisis {{ entry.name }}"
                >
                  <mat-icon>edit</mat-icon>
                </button>
                <button
                  mat-flat-button
                  class="restore-btn"
                  (click)="load(entry)"
                  matTooltip="Cargar estos datos en la aplicación"
                  aria-label="Restaurar análisis {{ entry.name }}"
                >
                  <mat-icon>restore</mat-icon>
                  Restaurar
                </button>
                <button
                  mat-icon-button
                  class="action-btn delete"
                  (click)="delete(entry.id)"
                  matTooltip="Eliminar este análisis"
                  aria-label="Eliminar análisis {{ entry.name }}"
                >
                  <mat-icon>delete_outline</mat-icon>
                </button>
              </div>
            </div>
          }
        </div>

        <!-- Footer action -->
        <div class="footer-actions">
          <button
            mat-stroked-button
            class="clear-all-btn"
            (click)="clearAll()"
            aria-label="Borrar todo el historial"
          >
            <mat-icon>delete_sweep</mat-icon>
            Limpiar historial completo
          </button>
        </div>
      }
    </div>
  `,
  styles: [`
    .history-wrap { display: flex; flex-direction: column; gap: 20px; }

    /* Page header */
    .page-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
    }

    .page-header-left { display: flex; align-items: center; gap: 14px; }

    .page-icon {
      width: 48px;
      height: 48px;
      border-radius: 14px;
      background: linear-gradient(135deg, var(--primary), var(--accent));
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      flex-shrink: 0;
    }

    .page-icon mat-icon { font-size: 26px; width: 26px; height: 26px; }

    .page-title { margin: 0; font-size: 1.2rem; font-weight: 700; color: var(--gray-900); }
    .page-subtitle { margin: 2px 0 0; font-size: 0.8rem; color: var(--gray-400); }

    .save-btn {
      background: linear-gradient(135deg, var(--primary), var(--primary-dark)) !important;
      color: white !important;
      border-radius: var(--radius-sm) !important;
      height: 42px !important;
      font-weight: 600 !important;
      font-size: 0.82rem !important;
      gap: 6px !important;
    }

    .save-btn[disabled] { opacity: 0.5 !important; }

    /* Stats strip */
    .stats-strip {
      display: flex;
      align-items: center;
      gap: 0;
      background: white;
      border: 1px solid var(--border);
      border-radius: var(--radius);
      overflow: hidden;
    }

    .stat {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 14px 16px;
      gap: 2px;
    }

    .stat-div { width: 1px; height: 36px; background: var(--border); flex-shrink: 0; }

    .stat-val { font-size: 1.3rem; font-weight: 700; color: var(--primary); line-height: 1.2; }
    .stat-label { font-size: 0.7rem; color: var(--gray-400); font-weight: 500; text-align: center; }

    /* Empty state */
    .empty-state {
      background: white;
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 60px 32px;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
    }

    .empty-icon {
      width: 72px;
      height: 72px;
      border-radius: 50%;
      background: var(--gray-100);
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--gray-300);
    }

    .empty-icon mat-icon { font-size: 36px; width: 36px; height: 36px; }

    .empty-title { margin: 0; font-size: 1rem; font-weight: 600; color: var(--gray-600); }
    .empty-text { margin: 0; font-size: 0.83rem; color: var(--gray-400); max-width: 380px; line-height: 1.6; }

    /* Entry list */
    .entry-list {
      background: white;
      border: 1px solid var(--border);
      border-radius: var(--radius);
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }

    /* Entry card */
    .entry-card {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 14px 20px;
      border-bottom: 1px solid var(--gray-100);
      transition: background 0.15s;
    }

    .entry-card:last-child { border-bottom: none; }
    .entry-card:hover { background: var(--gray-50); }

    .entry-index {
      width: 28px;
      height: 28px;
      border-radius: 50%;
      background: var(--primary-surface);
      color: var(--primary);
      font-size: 0.7rem;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .entry-info { flex: 1; min-width: 0; }

    .entry-name {
      margin: 0;
      font-size: 0.88rem;
      font-weight: 600;
      color: var(--gray-800);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .entry-meta {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
      margin-top: 4px;
    }

    .meta-chip {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      font-size: 0.72rem;
      color: var(--gray-500);
    }

    .meta-chip mat-icon { font-size: 13px; width: 13px; height: 13px; }

    /* Entry actions */
    .entry-actions {
      display: flex;
      align-items: center;
      gap: 4px;
      flex-shrink: 0;
    }

    .action-btn { color: var(--gray-400) !important; transition: color 0.2s !important; }
    .action-btn.edit:hover { color: var(--primary) !important; }
    .action-btn.delete:hover { color: var(--danger) !important; }

    .restore-btn {
      height: 34px !important;
      font-size: 0.78rem !important;
      font-weight: 600 !important;
      border-radius: var(--radius-sm) !important;
      background: var(--primary-surface) !important;
      color: var(--primary) !important;
      gap: 4px !important;
    }

    .restore-btn:hover {
      background: var(--primary) !important;
      color: white !important;
    }

    .restore-btn mat-icon { font-size: 16px !important; width: 16px !important; height: 16px !important; }

    /* Footer */
    .footer-actions {
      display: flex;
      justify-content: flex-end;
    }

    .clear-all-btn {
      color: var(--danger) !important;
      border-color: #fca5a5 !important;
      border-radius: var(--radius-sm) !important;
      font-size: 0.8rem !important;
    }

    /* Responsive */
    @media (max-width: 700px) {
      .entry-card { flex-wrap: wrap; }
      .entry-actions { width: 100%; justify-content: flex-end; }
      .stats-strip { flex-direction: column; }
      .stat-div { width: 80%; height: 1px; }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class HistoryComponent {
  state = inject(AppStateService);
  historyService = inject(HistoryService);

  totalPoints(): number {
    return this.historyService.history().reduce((acc, e) => acc + e.data.length, 0);
  }

  newestDate(): string {
    const h = this.historyService.history();
    if (h.length === 0) return '—';
    const latest = Math.max(...h.map(e => e.timestamp));
    return new Date(latest).toLocaleDateString('es', { day: '2-digit', month: '2-digit', year: 'numeric' });
  }

  saveCurrent() {
    const name = prompt('Nombre para este análisis:', `Análisis ${new Date().toLocaleString()}`);
    if (name !== null) {
      this.state.saveToHistory(name.trim() || `Análisis ${new Date().toLocaleString()}`);
    }
  }

  editName(entry: HistoryEntry) {
    const newName = prompt('Nuevo nombre para el análisis:', entry.name);
    if (newName !== null && newName.trim() !== '') {
      this.historyService.updateName(entry.id, newName.trim());
    }
  }

  load(entry: HistoryEntry) {
    if (confirm(`¿Deseas restaurar el análisis "${entry.name}"?\nLos datos actuales se reemplazarán.`)) {
      this.state.loadFromHistory(entry.data);
    }
  }

  delete(id: string) {
    this.historyService.deleteEntry(id);
  }

  clearAll() {
    if (confirm('¿Estás seguro de que deseas borrar todo el historial? Esta acción no se puede deshacer.')) {
      this.historyService.clearHistory();
    }
  }
}
