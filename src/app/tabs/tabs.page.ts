import { Component } from '@angular/core';
import { IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { walletOutline, statsChartOutline, walletSharp, layersOutline } from 'ionicons/icons';

@Component({
  selector: 'app-tabs',
  standalone: true,
  imports: [IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel],
  template: `
    <ion-tabs>
      <ion-tab-bar slot="bottom" class="xa-tabbar">
        <ion-tab-button tab="home">
          <ion-icon name="wallet-outline"></ion-icon>
          <ion-label>Xarajat</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="budget">
          <ion-icon name="layers-outline"></ion-icon>
          <ion-label>Budjet</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="stats">
          <ion-icon name="stats-chart-outline"></ion-icon>
          <ion-label>Statistika</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  `,
})
export class TabsPage {
  constructor() {
    addIcons({ walletOutline, statsChartOutline, walletSharp, layersOutline });
  }
}
