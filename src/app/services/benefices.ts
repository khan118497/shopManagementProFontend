import { Observable } from "rxjs";
import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";

@Injectable({
    providedIn: 'root'
})
export class BeneficeService {
    private url = 'http://localhost:8082/api/benefices';

    constructor(private http: HttpClient) {}

    getBeneficeAujourdhui(): Observable<number> {
        return this.http.get<number>(`${this.url}/aujourdhui`);
    }

    getBeneficeSemaine(): Observable<number> {
        return this.http.get<number>(`${this.url}/semaine`);
    }

    getBeneficeMois(annee?: number, mois?: number): Observable<number> {
        return this.http.get<number>(`${this.url}/mois`, {
            params: {
                ...(annee !== undefined && { annee }),
                ...(mois !== undefined && { mois })
            }
        });
    }

    getBeneficeAnnee(annee?: number): Observable<number> {
        return this.http.get<number>(`${this.url}/annee`, {
            params: {
                ...(annee !== undefined && { annee })
            }
        });
    }

    getBeneficePeriode(debut: string, fin: string): Observable<number> {
        return this.http.get<number>(`${this.url}/periode`, {
            params: { debut, fin }
        });
    }
}