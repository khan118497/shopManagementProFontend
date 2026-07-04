import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { User } from '../../models/user';
import { Role } from '../../models/role';
import { UserService } from '../../services/users';
import { Permission } from '../../models/permission';
import { Module } from '../../models/module';
import { PermissionService } from '../../services/permissions';
import { ChangeDetectorRef } from '@angular/core';
import { NotificationService } from '../../services/notifications';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './users.html',
  styleUrl: './users.css'
})
export class UserComponent implements OnInit {

  users = signal<User[]>([]);

  showModal = false;
  isEditing = false;

  currentUser: User = this.getDefaultUser();

  roles = Object.values(Role);
  modules = Object.values(Module);

  // 🔥 correction warning Angular
  selectedUser: User | null = null;
  notification: { message: string, type: 'success' | 'error' | null } = {
    message: '',
    type: null
  };

  showPermissionModal = false;
  currentPermissions: Permission[] = [];

  constructor(
    private api: UserService,
    private permissionService: PermissionService,
    private cdr: ChangeDetectorRef,
    private notif: NotificationService,
    public authService:AuthService

  ) { }

  ngOnInit(): void {
    this.loadUsers();
  }

  // ================= USERS =================

  loadUsers(): void {
    this.api.getAllUsers().subscribe({
      next: (data) => this.users.set(data),
      error: (err) => console.error(err)
    });
  }

  openAddModal(): void {
    this.isEditing = false;
    this.currentUser = this.getDefaultUser();
    this.showModal = true;
  }

  openEditModal(user: User): void {
    this.isEditing = true;
    this.currentUser = { ...user, password: '' };
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
  }

  saveUser(): void {

    const req = this.isEditing
      ? this.api.updateUser(this.currentUser.id!, this.currentUser)
      : this.api.createUser(this.currentUser);

    req.subscribe({
      next: (res) => {
        if (this.isEditing) {
          this.users.update(list =>
            list.map(u => u.id === res.id ? res : u)
          );
        } else {
          this.users.update(list => [...list, res]);
        }

        this.closeModal();
      },
      error: (err) => {

        console.log(err);

        console.log(err.error);

        console.log(err.error.erreurs);

      }
    });
  }

  deleteUser(id: number): void {

    if (!confirm("Voulez-vous supprimer cet utilisateur ?")) return;

    this.api.deleteUser(id).subscribe({
      next: () => {
        this.users.update(list => list.filter(u => u.id !== id));
      },
      error: (err) => console.error(err)
    });
  }

  // ================= PERMISSIONS =================
  openPermissions(user: User): void {

    console.log("1 - click");

    this.selectedUser = user;

    this.permissionService.getPermissionsByUser(user.id!).subscribe({

      next: (permissions) => {

        this.currentPermissions = this.modules.map(module => {

          const existing = permissions.find(p => p.module === module);

          return existing ?? {
            module,
            canRead: false,
            canCreate: false,
            canUpdate: false,
            canDelete: false
          };

        });

        this.showPermissionModal = true;

        this.cdr.detectChanges();
      },

      error: (err) => {
        console.error("ERREUR", err);
      }

    });

  }

  closePermissionModal(): void {
    this.showPermissionModal = false;
  }

  savePermissions(): void {

    if (!this.selectedUser?.id) return;

    const payload = structuredClone(this.currentPermissions);

    payload.forEach(p => {
      if (p.module === Module.DASHBOARD) {
        p.canRead = true;
        p.canCreate = false;
        p.canUpdate = false;
        p.canDelete = false;
      }
    });

    this.permissionService.savePermissions(
      this.selectedUser.id,
      payload
    ).subscribe({
      next: () => {

        this.showPermissionModal = false;
        this.selectedUser = null;
        this.cdr.detectChanges();
        this.notif.show('Permissions enregistrées avec succès', 'success');

      },
      error: (err) => console.error(err)
    });
  }

  // ================= LOGIQUE PERMISSIONS =================

  grantAllPermissions(): void {
    this.currentPermissions.forEach(p => {
      if (p.module !== Module.DASHBOARD) {
        p.canRead = true;
        p.canCreate = true;
        p.canUpdate = true;
        p.canDelete = true;
      }
    });
  }

  grantReadOnly(): void {
    this.currentPermissions.forEach(p => {
      if (p.module !== Module.DASHBOARD) {
        p.canRead = true;
        p.canCreate = false;
        p.canUpdate = false;
        p.canDelete = false;
      }
    });
  }

  revokeAllPermissions(): void {
    this.currentPermissions.forEach(p => {
      if (p.module !== Module.DASHBOARD) {
        p.canRead = false;
        p.canCreate = false;
        p.canUpdate = false;
        p.canDelete = false;
      }
    });
  }

  onReadChange(p: Permission): void {
    if (!p.canRead) {
      p.canCreate = false;
      p.canUpdate = false;
      p.canDelete = false;
    }
  }

  onActionChange(p: Permission): void {
    if (p.canCreate || p.canUpdate || p.canDelete) {
      p.canRead = true;
    }
  }
  //affichage de notification
  showNotification(message: string, type: 'success' | 'error' = 'success') {

    this.notification = {
      message,
      type
    };

    setTimeout(() => {
      this.notification = { message: '', type: null };
    }, 3000);
  }

  // ================= DEFAULT =================

  private getDefaultUser(): User {
    return {
      nom: '',
      email: '',
      password: '',
      role: Role.EMPLOYE,
      permissions: []
    };
  }

  showPasswordModal = false;

selectedPasswordUser: User | null = null;

newPassword = '';

confirmPassword = '';
openPasswordModal(user: User): void {

  this.selectedPasswordUser = user;
  

  this.newPassword = '';

  this.confirmPassword = '';

  this.showPasswordModal = true;

}

closePasswordModal(): void {

  this.showPasswordModal = false;

  this.selectedPasswordUser = null;

}

changePassword(): void {

  if (!this.selectedPasswordUser?.id) return;

  if (this.newPassword !== this.confirmPassword) {
    this.notif.show("Les mots de passe ne correspondent pas", "error");
    return;
  }

  const payload = {
    password: this.newPassword
  };

  this.api.updatePassword(this.selectedPasswordUser.id, payload)
    .subscribe({
      next: () => {

        this.notif.show("Mot de passe modifié avec succès", "success");

        this.closePasswordModal();

        this.selectedPasswordUser = null;
        this.newPassword = '';
        this.confirmPassword = '';

      },
      error: (err) => {

        console.error(err);

        this.notif.show(
          err?.error?.message || "Erreur lors du changement de mot de passe",
          "error"
        );

      }
    });
}

getAdminCount(): number {
    return this.users().filter(u => u.role === 'ADMIN_GERANT').length;
}

getEmployeeCount(): number {
    return this.users().filter(u => u.role === 'EMPLOYE').length;
}
}