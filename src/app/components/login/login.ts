import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { Login } from '../../models/login';
import { AuthService } from '../../services/auth';
import { NotificationService } from '../../services/notifications';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule
    ],
    templateUrl: './login.html',
    styleUrl: './login.css'
})
export class LoginComponent {

    // ============================
    // Données du formulaire
    // ============================

    loginData: Login = {
        email: '',
        password: ''
    };

    hidePassword: boolean = true;

    // ============================
    // Message d'erreur (affiché dans le template)
    // ============================

    errorMessage: string = '';

    // ============================
    // Constructeur
    // ============================

    constructor(
        private authService: AuthService,
        private router: Router,
        private notif: NotificationService
    ) { }

    // ============================
    // Afficher/Masquer le mot de passe
    // ============================

    togglePasswordVisibility(): void {
        this.hidePassword = !this.hidePassword;
    }
    // ============================
    // Connexion
    // ============================

    login(): void {
        this.errorMessage = '';

        this.authService.login(this.loginData).subscribe({

            next: (user) => {
                console.log("Connexion réussie :", user);

                // Sauvegarder l'utilisateur connecté
                this.authService.saveUser(user);

                // ✅ Notification de succès via le service
                this.notif.show(
                    'Connexion réussie ! Bienvenue ' + user.nom,
                    'success'
                );

                // Redirection selon les permissions
                this.router.navigateByUrl(
                    this.authService.getDefaultRoute()
                );
            },

  error: (err) => {

    console.log("Erreur complète :", err);
    console.log("err.error =", err.error);
    console.log("message =", err.error?.message);

    const msg = err.error?.message || 'Email ou mot de passe incorrect.';

    this.errorMessage = msg;

    this.notif.show(msg, 'error');
}

        });
    }
}