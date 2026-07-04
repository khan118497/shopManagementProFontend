import { Injectable } from '@angular/core';

import { HttpClient } from '@angular/common/http';

import { Observable } from 'rxjs';

import { Permission } from '../models/permission';

@Injectable({
  providedIn: 'root'
})
export class PermissionService {

  private apiUrl = 'http://localhost:8082/api/permissions';

  constructor(private http: HttpClient) { }

  // Toutes les permissions (debug)
  getAllPermissions(): Observable<Permission[]> {

    return this.http.get<Permission[]>(this.apiUrl);

  }

  // Permissions d'un utilisateur
  getPermissionsByUser(userId: number): Observable<Permission[]> {

    return this.http.get<Permission[]>(
      `${this.apiUrl}/user/${userId}`
    );

  }

  // Enregistrer toutes les permissions
  savePermissions(
    userId: number,
    permissions: Permission[]
  ): Observable<Permission[]> {

    return this.http.put<Permission[]>(
      `${this.apiUrl}/user/${userId}`,
      permissions
    );

  }

}