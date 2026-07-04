import { Component, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';

import { AuthService } from '../../services/auth';
import { NotificationsComponent } from '../notifications/notifications';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-main',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    NotificationsComponent,
    FormsModule
  ],
  templateUrl: './main.html',
  styleUrl: './main.css'
})
export class MainComponent {

  constructor(
    public authService: AuthService,
    private router: Router
  ) { }

  canRead(module: string): boolean {

    return this.authService.canRead(module);

  }

  canCreate(module: string): boolean {

    return this.authService.canCreate(module);

  }

  canUpdate(module: string): boolean {

    return this.authService.canUpdate(module);

  }

  canDelete(module: string): boolean {

    return this.authService.canDelete(module);

  }

  isAdmin(): boolean {

    return this.authService.isAdmin();

  }

  logout(): void {

    this.authService.logout();

    this.router.navigate(['/login']);

  }
  sidebarOpen = false;

  closeSidebar(): void {
    this.sidebarOpen = false;
  }
  // Sidebar desktop (nouveau)
  sidebarCollapsed = false;
  toggleSidebar(): void {

    // Mobile
    if (window.innerWidth <= 768) {

      this.sidebarOpen = !this.sidebarOpen;

    }

    // Desktop
    else {

      this.sidebarCollapsed = !this.sidebarCollapsed;

    }

  }
  @HostListener('window:resize')
  onResize(): void {

    // Si on repasse en desktop, on ferme l'overlay mobile
    if (window.innerWidth > 768) {

      this.sidebarOpen = false;

    }


  }
  searchText: string = '';

  onSearch(): void {
    console.log('Recherche :', this.searchText);

    // Ici tu pourras connecter plus tard :
    // - filtrage produits
    // - filtrage ventes
    // - navigation
  }

  darkMode: boolean = false;

toggleDarkMode(): void {

  this.darkMode = !this.darkMode;

  if (this.darkMode) {
    document.body.classList.add('dark-mode');
  } else {
    document.body.classList.remove('dark-mode');
  }

}
}