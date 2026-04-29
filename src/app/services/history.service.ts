import { Injectable, signal, effect } from '@angular/core';
import { DataPoint } from '../models/regression.models';

export interface HistoryEntry {
  id: string;
  name: string;
  timestamp: number;
  data: DataPoint[];
}

@Injectable({
  providedIn: 'root'
})
export class HistoryService {
  private readonly STORAGE_KEY = 'regression_analysis_history';
  
  // Signal to store history list
  history = signal<HistoryEntry[]>(this.loadFromStorage());

  constructor() {
    // Automatically save to localStorage whenever the history signal changes
    effect(() => {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.history()));
    });
  }

  saveState(data: DataPoint[], customName?: string) {
    if (data.length === 0) return;

    const newEntry: HistoryEntry = {
      id: crypto.randomUUID(),
      name: customName || `Análisis ${new Date().toLocaleString()}`,
      timestamp: Date.now(),
      data: [...data] // Clone data
    };

    this.history.update(h => [newEntry, ...h]);
  }

  deleteEntry(id: string) {
    this.history.update(h => h.filter(entry => entry.id !== id));
  }

  updateName(id: string, newName: string) {
    this.history.update(h => h.map(entry => 
      entry.id === id ? { ...entry, name: newName } : entry
    ));
  }

  clearHistory() {
    this.history.set([]);
  }

  private loadFromStorage(): HistoryEntry[] {
    const stored = localStorage.getItem(this.STORAGE_KEY);
    if (!stored) return [];
    try {
      return JSON.parse(stored);
    } catch (e) {
      console.error('Error parsing history from localStorage', e);
      return [];
    }
  }
}
