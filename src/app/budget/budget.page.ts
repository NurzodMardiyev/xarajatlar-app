import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonContent, ToastController, AlertController } from '@ionic/angular/standalone';
import { ExpenseService, BudgetSummary } from '../services/expense.service';
import { DEFAULT_BUDGET_ID } from '../models/expense.model';

@Component({
  selector: 'app-budget',
  standalone: true,
  imports: [FormsModule, IonContent],
  templateUrl: './budget.page.html',
  styleUrls: ['./budget.page.scss'],
})
export class BudgetPage {
  defaultId = DEFAULT_BUDGET_ID;
  summaries: BudgetSummary[] = [];

  name = '';
  limit = '';

  constructor(
    private svc: ExpenseService,
    private toast: ToastController,
    private alert: AlertController,
  ) {
    this.svc.budgets$.subscribe(() => this.rebuild());
    this.svc.expenses$.subscribe(() => this.rebuild());
  }

  ionViewWillEnter() { this.rebuild(); }

  private rebuild() {
    this.summaries = this.svc.budgetSummaries();
  }

  fmt(n: number): string {
    return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }

  progress(b: BudgetSummary): number {
    if (b.limit == null || b.limit === 0) return 0;
    return Math.min(100, Math.round((b.spent / b.limit) * 100));
  }

  async add() {
    if (!this.name.trim()) {
      this.flash('Budjet nomini kiriting');
      return;
    }
    const lim = parseFloat(this.limit.replace(/\s/g, ''));
    await this.svc.addBudget(this.name, isNaN(lim) ? null : lim);
    this.name = '';
    this.limit = '';
    this.flash('Budjet qo\u2018shildi \u2713');
  }

  onLimit(ev: any) {
    this.limit = (ev.target?.value ?? '').replace(/[^\d\s]/g, '');
  }

  async confirmRemove(b: BudgetSummary) {
    const a = await this.alert.create({
      header: b.name,
      message: b.count
        ? `Bu budjetdagi ${b.count} ta yozuv "Mening" budjetiga o‘tkaziladi. Davom etamizmi?`
        : 'Budjet o‘chirilsinmi?',
      buttons: [
        { text: 'Bekor', role: 'cancel' },
        { text: 'O‘chirish', role: 'destructive', handler: () => this.svc.removeBudget(b.id) },
      ],
    });
    await a.present();
  }

  private async flash(msg: string) {
    const t = await this.toast.create({ message: msg, duration: 1400, position: 'bottom', cssClass: 'xa-toast' });
    await t.present();
  }
}
