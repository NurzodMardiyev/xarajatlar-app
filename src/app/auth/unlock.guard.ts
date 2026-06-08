import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

export const unlockGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.unlocked) return true;
  router.navigateByUrl('/lock', { replaceUrl: true });
  return false;
};
