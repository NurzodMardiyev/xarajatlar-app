import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonContent, ToastController } from '@ionic/angular/standalone';
import { ExpenseService } from '../services/expense.service';
import { Expense, Budget, CATEGORIES, CAT_MAP, DEFAULT_BUDGET_ID } from '../models/expense.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [FormsModule, IonContent],
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
})
export class HomePage {
  categories = CATEGORIES;
  catMap = CAT_MAP;

  amount = '';
  cat = 'oziq';
  note = '';
  budgetId = DEFAULT_BUDGET_ID;

  items: Expense[] = [];
  budgets: Budget[] = [];
  budgetMap: Record<string, Budget> = {};
  todayTotal = 0;
  monthTotal = 0;
  monthByCat: { key: string; total: number; label: string; icon: string; color: string }[] = [];
  groups: { label: string; sum: number; rows: Expense[] }[] = [];

  weekdays = ['Yak', 'Dush', 'Sesh', 'Chor', 'Pay', 'Jum', 'Shan'];
  months = ['yanvar','fevral','mart','aprel','may','iyun','iyul','avgust','sentabr','oktabr','noyabr','dekabr'];
  now = new Date();

  constructor(private svc: ExpenseService, private toast: ToastController) {
    this.svc.expenses$.subscribe(items => {
      this.items = items;
      this.recompute();
    });
    this.svc.budgets$.subscribe(budgets => {
      this.budgets = budgets;
      this.budgetMap = {};
      budgets.forEach(b => (this.budgetMap[b.id] = b));
      // Tanlangan budjet o'chirilgan bo'lsa, asosiyga qaytaramiz
      if (!this.budgetMap[this.budgetId]) this.budgetId = DEFAULT_BUDGET_ID;
    });
  }

  fmt(n: number): string {
    return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }

  private dayKey(d: Date) { return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`; }
  private monthK(d: Date) { return `${d.getFullYear()}-${d.getMonth()}`; }

  private dayLabel(ts: number): string {
    const d = new Date(ts);
    const today = new Date();
    if (this.dayKey(d) === this.dayKey(today)) return 'Bugun';
    const y = new Date(); y.setDate(y.getDate() - 1);
    if (this.dayKey(d) === this.dayKey(y)) return 'Kecha';
    return `${d.getDate()} ${this.months[d.getMonth()]}, ${this.weekdays[d.getDay()]}`;
  }

  private recompute() {
    const todayK = this.dayKey(new Date());
    const monthK = this.monthK(new Date());

    this.todayTotal = this.items
      .filter(x => this.dayKey(new Date(x.ts)) === todayK)
      .reduce((s, x) => s + x.amount, 0);

    this.monthTotal = this.items
      .filter(x => this.monthK(new Date(x.ts)) === monthK)
      .reduce((s, x) => s + x.amount, 0);

    this.monthByCat = this.svc.monthByCategory().map(c => ({
      ...c, ...this.catMap[c.key],
    }));

    const g: Record<string, Expense[]> = {};
    [...this.items].sort((a, b) => b.ts - a.ts).forEach(x => {
      const k = this.dayKey(new Date(x.ts));
      (g[k] = g[k] || []).push(x);
    });
    this.groups = Object.values(g).map(rows => ({
      label: this.dayLabel(rows[0].ts),
      sum: rows.reduce((s, x) => s + x.amount, 0),
      rows,
    }));
  }

  async add() {
    const val = parseFloat(this.amount.replace(/\s/g, ''));
    if (!val || val <= 0) {
      this.flash('Summani kiriting');
      return;
    }
    await this.svc.add(val, this.cat, this.note, this.budgetId);
    this.amount = '';
    this.note = '';
    this.flash('Qo\u2018shildi \u2713');
  }

  async remove(id: string) {
    await this.svc.remove(id);
  }

  onAmount(ev: any) {
    this.amount = (ev.target?.value ?? '').replace(/[^\d\s]/g, '');
  }

  private async flash(msg: string) {
    const t = await this.toast.create({ message: msg, duration: 1400, position: 'bottom', cssClass: 'xa-toast' });
    await t.present();
  }
}
