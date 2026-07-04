
import { Component, OnInit, signal, OnDestroy } from "@angular/core";
import { CommonModule } from "@angular/common";
import { interval, Subscription } from "rxjs";

import { DashboardService, DashboardStats } from "../../services/dashboard";

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './dashboard.html',
    styleUrl: './dashboard.css'
})
export class DashboardComponent implements OnInit, OnDestroy {

    stats = signal<DashboardStats | null>(null);
    loading = signal<boolean>(true);
    error = signal<string | null>(null);

    private refreshSub?: Subscription;

    constructor(private api: DashboardService) { }

    ngOnInit(): void {

        // chargement initial
        this.loadDashboard();

        // 🔁 AUTO REFRESH (temps réel simulé)
        this.refreshSub = interval(15000).subscribe(() => {
            this.loadDashboard(false);
        });

    }

    loadDashboard(showLoading: boolean = true): void {

        if (showLoading) this.loading.set(true);

        this.api.getDashboard().subscribe({

            next: (data) => {
                this.stats.set(data);
                this.loading.set(false);
                this.error.set(null);
            },

            error: (err) => {
                console.error(err);
                this.error.set("Erreur de chargement dashboard");
                this.loading.set(false);
            }

        });

    }

    refresh(): void {
        this.loadDashboard(true);
    }

    ngOnDestroy(): void {
        this.refreshSub?.unsubscribe();
    }

}