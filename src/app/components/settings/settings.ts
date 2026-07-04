import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth';
import { UserService } from '../../services/users';
import { NotificationService } from '../../services/notifications';
import { User } from '../../models/user';

@Component({
    selector: 'app-settings',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './settings.html',
    styleUrl: './settings.css'
})
export class SettingsComponent implements OnInit {

    user: User | null = null;

    oldPassword = '';
    newPassword = '';
    confirmPassword = '';

    constructor(
        private auth: AuthService,
        private api: UserService,
        private notif: NotificationService
    ) { }

    ngOnInit(): void {
        this.user = this.auth.getUser();
    }

    updateProfile() {

        if (!this.user) return;

        this.api.updateUser(this.user.id!, this.user).subscribe({
            next: (res) => {
                this.auth.saveUser(res);
                this.notif.show("Profil mis à jour", "success");
            },
            error: () => {
                this.notif.show("Erreur modification profil", "error");
            }
        });

    }

    changePassword() {

        if (!this.user) return;

        if (this.newPassword !== this.confirmPassword) {
            this.notif.show("Les mots de passe ne correspondent pas", "error");
            return;
        }

        this.api.changePassword(this.user.id!, {
            oldPassword: this.oldPassword,
            newPassword: this.newPassword
        }).subscribe({
            next: () => {
                this.notif.show("Mot de passe modifié", "success");

                this.oldPassword = '';
                this.newPassword = '';
                this.confirmPassword = '';
            },
            error: (err) => {
                this.notif.show(
                    err?.error?.message || "Erreur mot de passe",
                    "error"
                );
            }
        });

    }
}