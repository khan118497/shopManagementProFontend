import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Login } from '../models/login';
import { User } from '../models/user';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private apiUrl = 'http://localhost:8082/api/auth';

  // Utilisateur connecté (Signal)
  currentUser = signal<User | null>(null);

  constructor(private http: HttpClient) {

    // Restaurer l'utilisateur au démarrage
    const user = localStorage.getItem('user');

    if (user) {
      this.currentUser.set(JSON.parse(user));
    }

  }

  // ==========================
  // AUTH
  // ==========================

  login(login: Login): Observable<User> {

    return this.http.post<User>(`${this.apiUrl}/login`, login);

  }

  saveUser(user: User): void {

    localStorage.setItem('user', JSON.stringify(user));

    // Mise à jour immédiate du Signal
    this.currentUser.set(user);

  }

  getUser(): User | null {

    return this.currentUser();

  }

  logout(): void {

    localStorage.removeItem('user');

    this.currentUser.set(null);

  }

  isLoggedIn(): boolean {

    return this.currentUser() != null;

  }

  // ==========================
  // ROLE
  // ==========================

  isAdmin(): boolean {

    return this.currentUser()?.role === 'ADMIN_GERANT';

  }

  // ==========================
  // PERMISSIONS
  // ==========================

  getPermissions() {

    const user = this.currentUser();

    if (!user) {

      return [];

    }

    return user.permissions ?? [];

  }

  canRead(module: string): boolean {

    if (this.isAdmin()) {
      return true;
    }

    return this.getPermissions().some(p =>
      p.module === module && p.canRead
    );

  }

  canCreate(module: string): boolean {

    if (this.isAdmin()) {
      return true;
    }

    return this.getPermissions().some(p =>
      p.module === module && p.canCreate
    );

  }

  canUpdate(module: string): boolean {

    if (this.isAdmin()) {
      return true;
    }

    return this.getPermissions().some(p =>
      p.module === module && p.canUpdate
    );

  }

  canDelete(module: string): boolean {

    if (this.isAdmin()) {
      return true;
    }

    return this.getPermissions().some(p =>
      p.module === module && p.canDelete
    );

  }

  // ==========================
  // ROUTE PAR DEFAUT
  // ==========================

  getDefaultRoute(): string {

    if (this.isAdmin()) {
      return '/main/dashboard';
    }

    const permissions = this.getPermissions();

    const ordreModules = [
      'DASHBOARD',
      'PRODUIT',
      'ACHAT',
      'VENTE',
      'DEPENSE',
      'BENEFICE',
      'UTILISATEUR'
    ];

    for (const module of ordreModules) {

      const permission = permissions.find(p =>
        p.module === module && p.canRead
      );

      if (permission) {

        switch (module) {

          case 'DASHBOARD':
            return '/main/dashboard';

          case 'PRODUIT':
            return '/main/produits';

          case 'ACHAT':
            return '/main/achats';

          case 'VENTE':
            return '/main/ventes';

          case 'DEPENSE':
            return '/main/depenses';

          case 'BENEFICE':
            return '/main/beneficesPertes';

          case 'UTILISATEUR':
            return '/main/users';

        }

      }

    }

    return '/login';

  }

}