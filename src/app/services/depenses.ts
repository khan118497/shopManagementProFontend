import { Observable } from "rxjs";
import { Depense } from "../models/depense";
import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";

@Injectable({
    providedIn: 'root'
})
export class DepenseService {
    private url = 'http://localhost:8082/api/depenses';

    constructor(private http: HttpClient) {}

    // ─── CRUD simple ───
    getAllDepense(): Observable<Depense[]> {
        return this.http.get<Depense[]>(this.url);
    }

    // ✅ CORRECTION : any → Depense (cohérent avec Vente/Produit)
    createDepense(data: Depense): Observable<Depense> {
        return this.http.post<Depense>(this.url, data);
    }

    updateDepense(id: number, data: Depense): Observable<Depense> {
        return this.http.put<Depense>(`${this.url}/${id}`, data);
    }

    deleteDepense(id: number): Observable<void> {
        return this.http.delete<void>(`${this.url}/${id}`);
    }

    // ─── JOUR ───
    getDepensesAujourdhui(): Observable<Depense[]> {
        return this.http.get<Depense[]>(`${this.url}/aujourdhui`);
    }

    // ─── SEMAINE ───
    getDepensesSemaine(): Observable<Depense[]> {
        return this.http.get<Depense[]>(`${this.url}/semaine`);
    }

    getTotalSemaine(): Observable<number> {
        return this.http.get<number>(`${this.url}/semaine/total`);
    }

    // ─── MOIS ───
    // ✅ CORRECTION : "!== undefined" au lieu de juste la valeur (évite le piège du 0 falsy)
    getDepensesMois(annee?: number, mois?: number): Observable<Depense[]> {
        return this.http.get<Depense[]>(`${this.url}/mois`, {
            params: {
                ...(annee !== undefined && { annee }),
                ...(mois !== undefined && { mois })
            }
        });
    }

    getTotalMois(annee?: number, mois?: number): Observable<number> {
        return this.http.get<number>(`${this.url}/mois/total`, {
            params: {
                ...(annee !== undefined && { annee }),
                ...(mois !== undefined && { mois })
            }
        });
    }

    // ─── ANNEE ───
    getDepensesAnnee(annee?: number): Observable<Depense[]> {
        return this.http.get<Depense[]>(`${this.url}/annee`, {
            params: {
                ...(annee !== undefined && { annee })
            }
        });
    }

    getTotalAnnee(annee?: number): Observable<number> {
        return this.http.get<number>(`${this.url}/annee/total`, {
            params: {
                ...(annee !== undefined && { annee })
            }
        });
    }

    // ─── PERIODE ───
    getDepensesPeriode(debut: string, fin: string): Observable<Depense[]> {
        return this.http.get<Depense[]>(`${this.url}/periode`, {
            params: { debut, fin }
        });
    }

    getTotalPeriode(debut: string, fin: string): Observable<number> {
        return this.http.get<number>(`${this.url}/periode/total`, {
            params: { debut, fin }
        });
    }
}