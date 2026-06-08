import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Storage } from '@ionic/storage-angular';
import {
  Expense, Budget, DEFAULT_BUDGET, DEFAULT_BUDGET_ID, BUDGET_COLORS,
} from '../models/expense.model';

const KEY_EXPENSES = 'expenses-all';
const KEY_BUDGETS = 'budgets-all';

export interface RangeStat {
  current: number;
  previous: number;
  deltaPct: number;
  count: number;
}

export interface BudgetSummary extends Budget {
  spent: number;       // shu budjetdan jami sarflangan
  remaining: number | null; // limit bo'lsa: limit - spent
  count: number;       // yozuvlar soni
}

@Injectable({ providedIn: 'root' })
export class ExpenseService {
  private _storage: Storage | null = null;
  private items: Expense[] = [];
  private budgets: Budget[] = [];

  expenses$ = new BehaviorSubject<Expense[]>([]);
  budgets$ = new BehaviorSubject<Budget[]>([]);

  constructor(private storage: Storage) {}

  async init(): Promise<void> {
    this._storage = await this.storage.create();

    // Budjetlar
    const savedBudgets = await this._storage.get(KEY_BUDGETS);
    this.budgets = Array.isArray(savedBudgets) && savedBudgets.length
      ? savedBudgets
      : [{ ...DEFAULT_BUDGET }];

    // Xarajatlar (eski yozuvlarni "Mening" budjetiga bog'lash)
    const saved = await this._storage.get(KEY_EXPENSES);
    this.items = (Array.isArray(saved) ? saved : []).map((x: Expense) => ({
      ...x,
      budgetId: x.budgetId || DEFAULT_BUDGET_ID,
    }));

    this.budgets$.next(this.budgets);
    this.expenses$.next(this.items);
  }

  private async persistExpenses() {
    this.expenses$.next([...this.items]);
    await this._storage?.set(KEY_EXPENSES, this.items);
  }

  private async persistBudgets() {
    this.budgets$.next([...this.budgets]);
    await this._storage?.set(KEY_BUDGETS, this.budgets);
  }

  // ── Xarajatlar ──────────────────────────────────────────────
  async add(amount: number, cat: string, note: string, budgetId: string): Promise<void> {
    const entry: Expense = {
      id: Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      amount, cat, note: note.trim(), ts: Date.now(),
      budgetId: budgetId || DEFAULT_BUDGET_ID,
    };
    this.items = [entry, ...this.items];
    await this.persistExpenses();
  }

  async remove(id: string): Promise<void> {
    this.items = this.items.filter(x => x.id !== id);
    await this.persistExpenses();
  }

  getAll(): Expense[] { return this.items; }
  getBudgets(): Budget[] { return this.budgets; }

  // ── Budjetlar ───────────────────────────────────────────────
  async addBudget(name: string, limit: number | null): Promise<void> {
    const color = BUDGET_COLORS[this.budgets.length % BUDGET_COLORS.length];
    const b: Budget = {
      id: 'b-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5),
      name: name.trim(),
      color,
      limit: limit && limit > 0 ? limit : null,
    };
    this.budgets = [...this.budgets, b];
    await this.persistBudgets();
  }

  async removeBudget(id: string): Promise<void> {
    if (id === DEFAULT_BUDGET_ID) return; // asosiy budjet o'chmaydi
    // Bu budjetdagi xarajatlarni "Mening" ga qaytaramiz
    this.items = this.items.map(x =>
      x.budgetId === id ? { ...x, budgetId: DEFAULT_BUDGET_ID } : x);
    this.budgets = this.budgets.filter(b => b.id !== id);
    await this.persistBudgets();
    await this.persistExpenses();
  }

  /** Har bir budjet bo'yicha jami sarf (qarz/limit hisobi) */
  budgetSummaries(): BudgetSummary[] {
    return this.budgets.map(b => {
      let spent = 0, count = 0;
      for (const x of this.items) {
        if (x.budgetId === b.id) { spent += x.amount; count++; }
      }
      return {
        ...b,
        spent,
        count,
        remaining: b.limit != null ? b.limit - spent : null,
      };
    });
  }

  // ── Vaqt oraliqlari ─────────────────────────────────────────
  private sumInRange(from: number, to: number): { sum: number; count: number } {
    let sum = 0, count = 0;
    for (const x of this.items) {
      if (x.ts >= from && x.ts < to) { sum += x.amount; count++; }
    }
    return { sum, count };
  }

  private startOfDay(d: Date): number {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  }

  private startOfWeek(d: Date): number {
    const day = (d.getDay() + 6) % 7;
    const m = new Date(d.getFullYear(), d.getMonth(), d.getDate() - day);
    return m.getTime();
  }

  private startOfMonth(d: Date): number {
    return new Date(d.getFullYear(), d.getMonth(), 1).getTime();
  }

  private pct(cur: number, prev: number): number {
    if (prev === 0) return cur === 0 ? 0 : 100;
    return Math.round(((cur - prev) / prev) * 100);
  }

  dailyStat(): RangeStat {
    const now = new Date();
    const todayStart = this.startOfDay(now);
    const cur = this.sumInRange(todayStart, todayStart + 86400000);
    const prev = this.sumInRange(todayStart - 86400000, todayStart);
    return { current: cur.sum, previous: prev.sum, count: cur.count, deltaPct: this.pct(cur.sum, prev.sum) };
  }

  weeklyStat(): RangeStat {
    const now = new Date();
    const weekStart = this.startOfWeek(now);
    const cur = this.sumInRange(weekStart, weekStart + 7 * 86400000);
    const prev = this.sumInRange(weekStart - 7 * 86400000, weekStart);
    return { current: cur.sum, previous: prev.sum, count: cur.count, deltaPct: this.pct(cur.sum, prev.sum) };
  }

  monthlyStat(): RangeStat {
    const now = new Date();
    const monthStart = this.startOfMonth(now);
    const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1).getTime();
    const prevMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1).getTime();
    const cur = this.sumInRange(monthStart, nextMonth);
    const prev = this.sumInRange(prevMonthStart, monthStart);
    return { current: cur.sum, previous: prev.sum, count: cur.count, deltaPct: this.pct(cur.sum, prev.sum) };
  }

  last7Days(): { label: string; total: number }[] {
    const days = ['Yak', 'Dush', 'Sesh', 'Chor', 'Pay', 'Jum', 'Shan'];
    const out: { label: string; total: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const start = this.startOfDay(d);
      const { sum } = this.sumInRange(start, start + 86400000);
      out.push({ label: days[d.getDay()], total: sum });
    }
    return out;
  }

  monthByCategory(): { key: string; total: number }[] {
    const now = new Date();
    const monthStart = this.startOfMonth(now);
    const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1).getTime();
    const m: Record<string, number> = {};
    for (const x of this.items) {
      if (x.ts >= monthStart && x.ts < nextMonth) m[x.cat] = (m[x.cat] || 0) + x.amount;
    }
    return Object.entries(m).map(([key, total]) => ({ key, total })).sort((a, b) => b.total - a.total);
  }
}
