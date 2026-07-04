import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Produit } from '../models/produits';

@Injectable({
  providedIn: 'root'
})
export class ProduitService {

  private url = 'http://localhost:8082/api/produits';

  constructor(private http: HttpClient) {}

  // ===========================
  // Tous les produits
  // ===========================

  getAllProduits(): Observable<Produit[]> {
    return this.http.get<Produit[]>(this.url);
  }

  // ===========================
  // Ajouter
  // Ton backend retourne UN Produit
  // ===========================

  createProduit(data: Produit): Observable<Produit> {
    return this.http.post<Produit>(this.url, data);
  }

  // ===========================
  // Modifier
  // ===========================

  updateProduit(id: number, data: Produit): Observable<Produit> {
    return this.http.put<Produit>(`${this.url}/${id}`, data);
  }

  // ===========================
  // Supprimer
  // ===========================

  deleteProduit(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  // ===========================
  // Recherche
  // ===========================

  search(type: string, value: string): Observable<Produit[] | Produit> {

    switch (type) {

      case 'nom':
        return this.http.get<Produit[]>(
          `${this.url}/recherche/nom?nom=${encodeURIComponent(value)}`
        );

      case 'categorie':
        return this.http.get<Produit[]>(
          `${this.url}/recherche/categorie?categorie=${encodeURIComponent(value)}`
        );

      case 'code':
        return this.http.get<Produit>(
          `${this.url}/recherche/code?code=${encodeURIComponent(value)}`
        );

      default:
        return this.http.get<Produit[]>(this.url);

    }

  }

}