import { Injectable } from "@angular/core";
import { HttpClient, HttpParams } from "@angular/common/http";
import { Observable } from "rxjs";
import { Vente } from "../models/vente";

@Injectable({
  providedIn: 'root'
})
export class VenteService {

  private readonly url = 'http://localhost:8082/api/ventes';

  constructor(private http: HttpClient) { }

  /* =====================================================
     CRUD
  ===================================================== */

  getAllVente(): Observable<Vente[]> {
    return this.http.get<Vente[]>(this.url);
  }

  createVente(data: Vente): Observable<Vente> {
    return this.http.post<Vente>(this.url, data);
  }

  updateVente(id: number, data: Vente): Observable<Vente> {
    return this.http.put<Vente>(`${this.url}/${id}`, data);
  }

  deleteVente(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  /* =====================================================
     FILTRES
  ===================================================== */

  ventesAujourdhui(): Observable<Vente[]> {
    return this.http.get<Vente[]>(`${this.url}/aujourdhui`);
  }

  ventesSemaine(): Observable<Vente[]> {
    return this.http.get<Vente[]>(`${this.url}/semaine`);
  }

  ventesMois(
    annee?: number,
    mois?: number
  ): Observable<Vente[]> {

    let params = new HttpParams();

    if (annee != null) {
      params = params.set('annee', annee);
    }

    if (mois != null) {
      params = params.set('mois', mois);
    }

    return this.http.get<Vente[]>(
      `${this.url}/mois`,
      { params }
    );

  }

  ventesAnnee(
    annee?: number
  ): Observable<Vente[]> {

    let params = new HttpParams();

    if (annee != null) {
      params = params.set('annee', annee);
    }

    return this.http.get<Vente[]>(
      `${this.url}/annee`,
      { params }
    );

  }

  ventesPeriode(
    debut: string,
    fin: string
  ): Observable<Vente[]> {

    const params = new HttpParams()
      .set('debut', debut)
      .set('fin', fin);

    return this.http.get<Vente[]>(
      `${this.url}/periode`,
      { params }
    );

  }

  /* =====================================================
     MONTANTS
  ===================================================== */

  getMontantJour(): Observable<number> {
    return this.http.get<number>(`${this.url}/montant/jour`);
  }

  getMontantSemaine(): Observable<number> {
    return this.http.get<number>(`${this.url}/montant/semaine`);
  }

  getMontantMois(
    annee?: number,
    mois?: number
  ): Observable<number> {

    let params = new HttpParams();

    if (annee != null) {
      params = params.set('annee', annee);
    }

    if (mois != null) {
      params = params.set('mois', mois);
    }

    return this.http.get<number>(
      `${this.url}/montant/mois`,
      { params }
    );

  }

  getMontantAnnee(
    annee?: number
  ): Observable<number> {

    let params = new HttpParams();

    if (annee != null) {
      params = params.set('annee', annee);
    }

    return this.http.get<number>(
      `${this.url}/montant/annee`,
      { params }
    );

  }

  getMontantPeriode(
    debut: string,
    fin: string
  ): Observable<number> {

    const params = new HttpParams()
      .set('debut', debut)
      .set('fin', fin);

    return this.http.get<number>(
      `${this.url}/montant/periode`,
      { params }
    );

  }

}