import { Observable } from "rxjs";
import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";

@Injectable({
    providedIn: 'root'
})
export class PerteService {
    private url = 'http://localhost:8082/api/pertes';

    constructor(private http: HttpClient) {}

    getPerteAujourdhui(): Observable<number> {
        return this.http.get<number>(`${this.url}/aujourdhui`);
    }

    getPerteSemaine(): Observable<number> {
        return this.http.get<number>(`${this.url}/semaine`);
    }

    getPerteMois(annee?: number, mois?: number): Observable<number> {
        return this.http.get<number>(`${this.url}/mois`, {
            params: {
                ...(annee !== undefined && { annee }),
                ...(mois !== undefined && { mois })
            }
        });
    }

    getPerteAnnee(annee?: number): Observable<number> {
        return this.http.get<number>(`${this.url}/annee`, {
            params: {
                ...(annee !== undefined && { annee })
            }
        });
    }

    getPertePeriode(debut: string, fin: string): Observable<number> {
        return this.http.get<number>(`${this.url}/periode`, {
            params: { debut, fin }
        });
    }
}