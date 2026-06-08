import { bootstrapApplication } from '@angular/platform-browser';
import { RouteReuseStrategy, provideRouter } from '@angular/router';
import { IonicRouteStrategy, provideIonicAngular } from '@ionic/angular/standalone';
import { importProvidersFrom, APP_INITIALIZER } from '@angular/core';
import { IonicStorageModule } from '@ionic/storage-angular';
import { Drivers } from '@ionic/storage';

import { AppComponent } from './app/app.component';
import { routes } from './app/app.routes';
import { ExpenseService } from './app/services/expense.service';

bootstrapApplication(AppComponent, {
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    provideIonicAngular({ mode: 'ios' }),
    provideRouter(routes),
    importProvidersFrom(
      IonicStorageModule.forRoot({
        name: 'xarajat_db',
        driverOrder: [Drivers.IndexedDB, Drivers.LocalStorage],
      })
    ),
    // App ochilganda storage'ni ishga tushirib, ma'lumotni yuklaymiz
    {
      provide: APP_INITIALIZER,
      multi: true,
      useFactory: (svc: ExpenseService) => () => svc.init(),
      deps: [ExpenseService],
    },
  ],
});
