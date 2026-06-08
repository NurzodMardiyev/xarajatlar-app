import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent } from '@ionic/angular/standalone';
import { AuthService } from './auth.service';

@Component({
  selector: 'app-lock',
  standalone: true,
  imports: [IonContent],
  template: `
    <ion-content class="lk-content">
      <div class="lk-wrap">
        <div class="lk-brand"><span class="lk-dot"></span> Xarajat</div>
        <div class="lk-title">Kodni kiriting</div>
        <div class="lk-sub">Davom etish uchun maxfiy kod kerak</div>

        <div class="lk-dots" [class.shake]="shake">
          @for (i of [0,1,2,3]; track i) {
            <span class="lk-dotpin" [class.filled]="entered.length > i"></span>
          }
        </div>

        <div class="lk-err">{{ error ? 'Noto‘g‘ri kod' : '' }}</div>

        <div class="lk-pad">
          @for (k of keys; track $index) {
            @if (k === 'del') {
              <button class="lk-key lk-fn" (click)="press('del')">⌫</button>
            } @else if (k === '') {
              <span class="lk-key lk-empty"></span>
            } @else {
              <button class="lk-key" (click)="press(k)">{{ k }}</button>
            }
          }
        </div>
      </div>
    </ion-content>
  `,
  styles: [`
    .lk-content { --background: transparent; }
    .lk-wrap {
      max-width: 360px; margin: 0 auto; min-height: 100%;
      display: flex; flex-direction: column; align-items: center;
      justify-content: center; padding: 40px 24px;
      padding-top: max(60px, env(safe-area-inset-top));
    }
    .lk-brand {
      font-family: 'Fraunces', serif; font-weight: 600; font-size: 24px;
      display: flex; align-items: center; gap: 8px; color: var(--xa-ink);
      margin-bottom: 36px;
    }
    .lk-dot { width: 9px; height: 9px; border-radius: 50%; background: var(--xa-accent); }
    .lk-title { font-family: 'Fraunces', serif; font-size: 26px; font-weight: 600; color: var(--xa-ink); }
    .lk-sub { font-size: 14px; color: var(--xa-muted); margin-top: 8px; text-align: center; }

    .lk-dots { display: flex; gap: 18px; margin: 34px 0 6px; }
    .lk-dotpin {
      width: 16px; height: 16px; border-radius: 50%;
      border: 2px solid var(--xa-accent); background: transparent; transition: .15s;
    }
    .lk-dotpin.filled { background: var(--xa-accent); transform: scale(1.05); }
    .lk-dots.shake { animation: lkshake .45s; }
    @keyframes lkshake {
      0%,100% { transform: translateX(0); }
      20%,60% { transform: translateX(-9px); }
      40%,80% { transform: translateX(9px); }
    }
    .lk-err { height: 20px; color: var(--xa-accent-deep); font-size: 13.5px; font-weight: 600; margin-bottom: 18px; }

    .lk-pad {
      display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px;
      width: 100%; max-width: 280px;
    }
    .lk-key {
      aspect-ratio: 1; border-radius: 50%; border: none;
      background: var(--xa-card); border: 1px solid var(--xa-line);
      font-family: 'Fraunces', serif; font-size: 26px; font-weight: 600;
      color: var(--xa-ink); cursor: pointer; transition: .12s;
      display: grid; place-items: center;
    }
    .lk-key:active { background: var(--xa-accent); color: #fff; transform: scale(.95); }
    .lk-fn { font-family: inherit; font-size: 22px; color: var(--xa-muted); }
    .lk-empty { background: transparent !important; border: none !important; pointer-events: none; }
  `],
})
export class LockPage {
  entered = '';
  error = false;
  shake = false;

  keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'];

  constructor(private auth: AuthService, private router: Router) {}

  press(k: string) {
    if (k === 'del') {
      this.entered = this.entered.slice(0, -1);
      this.error = false;
      return;
    }
    if (this.entered.length >= 4) return;
    this.entered += k;
    this.error = false;
    if (this.entered.length === 4) {
      setTimeout(() => this.submit(), 130);
    }
  }

  private submit() {
    if (this.auth.check(this.entered)) {
      this.router.navigateByUrl('/home', { replaceUrl: true });
    } else {
      this.error = true;
      this.shake = true;
      setTimeout(() => {
        this.entered = '';
        this.shake = false;
      }, 480);
    }
  }
}
