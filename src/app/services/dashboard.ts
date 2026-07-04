import { Observable } from "rxjs";
import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";

export interface DashboardStats {
    totalProduits: number;
    stockDisponible: number;
    produitsRupture: number;
    totalVentes: number;
    totalAchats: number;
    totalDepenses: number;
    beneficeGlobal: number;
    perteGlobale: number;
}

@Injectable({
    providedIn: 'root'
})
export class DashboardService {
    private url = 'http://localhost:8082/api/dashboard';

    constructor(private http: HttpClient) {}

    getDashboard(): Observable<DashboardStats> {
        return this.http.get<DashboardStats>(this.url);
    }
}