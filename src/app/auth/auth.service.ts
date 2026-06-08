import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class AuthService {
  // Ilova ochilganda qulflangan bo'ladi (har cold start da qayta so'raydi)
  unlocked = false;

  // Statik kirish kodi
  private readonly pin = '1309';

  check(code: string): boolean {
    if (code === this.pin) {
      this.unlocked = true;
      return true;
    }
    return false;
  }
}
