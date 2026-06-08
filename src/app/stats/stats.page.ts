import { Component } from '@angular/core';
import { IonContent } from '@ionic/angular/standalone';
import { ExpenseService, RangeStat } from '../services/expense.service';
import { CAT_MAP } from '../models/expense.model';

interface Card {
  title: string;
  prevLabel: string;
  stat: RangeStat;
}

@Component({
  selector: 'app-stats',
  standalone: true,
  imports: [IonContent],
  templateUrl: './stats.page.html',
  styleUrls: ['./stats.page.scss'],
})
export class StatsPage {
  catMap = CAT_MAP;
  cards: Card[] = [];
  chart: { label: string; total: number; h: number }[] = [];
  byCat: { label: string; icon: string; color: string; total: number; pct: number }[] = [];
  monthTotal = 0;
  selected: number | null = null;

  constructor(private svc: ExpenseService) {
    this.svc.expenses$.subscribe(() => this.build());
  }

  ionViewWillEnter() { this.build(); }

  fmt(n: number): string {
    return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }

  private build() {
    this.cards = [
      { title: 'Bugun',    prevLabel: 'kecha',        stat: this.svc.dailyStat() },
      { title: 'Bu hafta', prevLabel: 'o\u2018tgan hafta', stat: this.svc.weeklyStat() },
      { title: 'Bu oy',    prevLabel: 'o\u2018tgan oy',    stat: this.svc.monthlyStat() },
    ];

    const days = this.svc.last7Days();
    const max = Math.max(...days.map(d => d.total), 1);
    this.chart = days.map(d => ({ ...d, h: (d.total / max) * 100 }));
    // Standart holatda bugungi kun (oxirgi ustun) tanlangan bo'ladi
    this.selected = this.chart.length - 1;

    const cats = this.svc.monthByCategory();
    this.monthTotal = cats.reduce((s, c) => s + c.total, 0);
    this.byCat = cats.map(c => ({
      ...this.catMap[c.key],
      total: c.total,
      pct: this.monthTotal ? Math.round((c.total / this.monthTotal) * 100) : 0,
    }));
  }

  trendClass(p: number) { return p > 0 ? 'up' : p < 0 ? 'down' : 'flat'; }
  trendArrow(p: number) { return p > 0 ? '↑' : p < 0 ? '↓' : '–'; }
}
