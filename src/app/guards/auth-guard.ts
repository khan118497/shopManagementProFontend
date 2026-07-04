import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth';

export const authGuard: CanActivateFn = () => {

  console.log("===== AUTH GUARD =====");

  const auth = inject(AuthService);
  const router = inject(Router);

  console.log("User :", auth.getUser());
  console.log("isLoggedIn :", auth.isLoggedIn());

  if (auth.isLoggedIn()) {
    console.log("Autorisé");
    return true;
  }

  console.log("Redirection");

  router.navigate(['/login']);

  return false;
};