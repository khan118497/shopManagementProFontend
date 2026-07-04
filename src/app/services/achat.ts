import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Achat } from '../models/achat';

@Injectable({
  providedIn: 'root'
})
export class AchatService {

  private url = 'http://localhost:8082/api/achats';

  constructor(private http: HttpClient) {}

  // CRUD simple
  getAllAchats(): Observable<Achat[]> {
    return this.http.get<Achat[]>(this.url);
  }

  createAchat(data: Achat): Observable<Achat> {
    return this.http.post<Achat>(this.url, data);
  }

  updateAchat(id: number, data: Achat): Observable<Achat> {
    return this.http.put<Achat>(`${this.url}/${id}`, data);
  }

  deleteAchat(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  // JOUR
  getAchatsAujourdhui(): Observable<Achat[]> {
    return this.http.get<Achat[]>(`${this.url}/aujourdhui`);
  }

  getMontantAujourdhui(): Observable<number> {
    return this.http.get<number>(`${this.url}/montant/jour`);
  }

  // SEMAINE
  getAchatsSemaine(): Observable<Achat[]> {
    return this.http.get<Achat[]>(`${this.url}/semaine`);
  }

  getMontantSemaine(): Observable<number> {
    return this.http.get<number>(`${this.url}/montant/semaine`);
  }

  // MOIS
  getAchatsMois(annee?: number, mois?: number): Observable<Achat[]> {
    return this.http.get<Achat[]>(`${this.url}/mois`, {
      params: {
        ...(annee !== undefined && { annee }),
        ...(mois !== undefined && { mois })
      }
    });
  }

  getMontantMois(annee?: number, mois?: number): Observable<number> {
    return this.http.get<number>(`${this.url}/montant/mois`, {
      params: {
        ...(annee !== undefined && { annee }),
        ...(mois !== undefined && { mois })
      }
    });
  }

  // ANNEE
  getAchatsAnnee(annee?: number): Observable<Achat[]> {
    return this.http.get<Achat[]>(`${this.url}/annee`, {
      params: {
        ...(annee !== undefined && { annee })
      }
    });
  }

  getMontantAnnee(annee?: number): Observable<number> {
    return this.http.get<number>(`${this.url}/montant/annee`, {
      params: {
        ...(annee !== undefined && { annee })
      }
    });
  }

  // PERIODE
  getAchatsPeriode(debut: string, fin: string): Observable<Achat[]> {
    return this.http.get<Achat[]>(`${this.url}/periode`, {
      params: { debut, fin }
    });
  }

  getMontantPeriode(debut: string, fin: string): Observable<number> {
    return this.http.get<number>(`${this.url}/montant/periode`, {
      params: { debut, fin }
    });
  }
}