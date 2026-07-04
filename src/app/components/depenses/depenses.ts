import { Component, OnInit, signal } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";

import { Depense } from "../../models/depense";
import { DepenseService } from "../../services/depenses";
import { AuthService } from "../../services/auth";

@Component({
    selector: 'app-depenses',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule
    ],
    templateUrl: './depenses.html',
    styleUrl: './depenses.css'
})
export class DepensesComponent implements OnInit {

    // ==========================
    // DATA
    // ==========================
    depenses = signal<Depense[]>([]);

    typeFiltre: string = 'toutes';

    // Totaux
    totalCourant: number = 0;
    totalSemaine: number = 0;
    totalMois: number = 0;
    totalAnnee: number = 0;
    totalPeriode: number = 0;

    // Filtres
    annee?: number;
    mois?: number;
    dateDebut = '';
    dateFin = '';

    // Modal
    showModal = false;
    isEditing = false;
    currentDepense: Depense = this.getDefaultDepense();

    constructor(private api: DepenseService,public authService:AuthService) {}

    ngOnInit(): void {
        this.loadDepenses();
    }

    // ==========================
    // FILTRES
    // ==========================
    surChangementFiltre(): void {
        if (this.typeFiltre === 'toutes') {
            this.loadDepenses();
        } else if (this.typeFiltre === 'aujourdhui') {
            this.chargerAujourdhui();
        } else if (this.typeFiltre === 'semaine') {
            this.chargerSemaine();
        }
    }

    executerRecherche(): void {
        if (this.typeFiltre === 'mois') this.chargerMois();
        else if (this.typeFiltre === 'annee') this.chargerAnnee();
        else if (this.typeFiltre === 'periode') this.chargerPeriode();
    }

    reinitialiserFiltres(): void {
        this.typeFiltre = 'toutes';
        this.annee = undefined;
        this.mois = undefined;
        this.dateDebut = '';
        this.dateFin = '';
        this.loadDepenses();
    }

    // ==========================
    // LOAD DATA
    // ==========================
    loadDepenses(): void {
        this.api.getAllDepense().subscribe({
            next: (data) => {
                this.depenses.set(data);
                this.totalCourant = this.calculTotal(data);
            },
            error: (err) => console.error(err)
        });
    }

    chargerAujourdhui(): void {
        this.api.getDepensesAujourdhui().subscribe({
            next: (data) => {
                this.depenses.set(data);
                this.totalCourant = this.calculTotal(data);
            },
            error: (err) => console.error(err)
        });
    }

    chargerSemaine(): void {
        this.api.getDepensesSemaine().subscribe({
            next: (data) => this.depenses.set(data),
            error: (err) => console.error(err)
        });

        this.api.getTotalSemaine().subscribe({
            next: (total) => this.totalSemaine = total,
            error: (err) => console.error(err)
        });
    }

    chargerMois(): void {
        this.api.getDepensesMois(this.annee, this.mois).subscribe({
            next: (data) => this.depenses.set(data),
            error: (err) => console.error(err)
        });

        this.api.getTotalMois(this.annee, this.mois).subscribe({
            next: (total) => this.totalMois = total,
            error: (err) => console.error(err)
        });
    }

    chargerAnnee(): void {
        this.api.getDepensesAnnee(this.annee).subscribe({
            next: (data) => this.depenses.set(data),
            error: (err) => console.error(err)
        });

        this.api.getTotalAnnee(this.annee).subscribe({
            next: (total) => this.totalAnnee = total,
            error: (err) => console.error(err)
        });
    }

    chargerPeriode(): void {
        if (!this.dateDebut || !this.dateFin) {
            alert('Veuillez sélectionner les deux dates');
            return;
        }

        this.api.getDepensesPeriode(this.dateDebut, this.dateFin).subscribe({
            next: (data) => this.depenses.set(data),
            error: (err) => console.error(err)
        });

        this.api.getTotalPeriode(this.dateDebut, this.dateFin).subscribe({
            next: (total) => this.totalPeriode = total,
            error: (err) => console.error(err)
        });
    }

    // ==========================
    // TOTAL ACTUEL (IMPORTANT)
    // ==========================
    getTotalActuel(): number {
        switch (this.typeFiltre) {
            case 'semaine': return this.totalSemaine;
            case 'mois': return this.totalMois;
            case 'annee': return this.totalAnnee;
            case 'periode': return this.totalPeriode;
            default: return this.totalCourant;
        }
    }

    private calculTotal(data: Depense[]): number {
        return data.reduce((sum, d) => sum + (d.montant || 0), 0);
    }

    // ==========================
    // MODAL
    // ==========================
    private getDefaultDepense(): Depense {
        return {
            libelle: '',
            description: '',
            categorie: '',
            montant: 0,
            dateDepense: new Date().toISOString().split('T')[0]
        };
    }

    openAddModal(): void {
        this.isEditing = false;
        this.currentDepense = this.getDefaultDepense();
        this.showModal = true;
    }

    openEditModal(depense: Depense): void {
        this.isEditing = true;
        this.currentDepense = { ...depense };
        this.showModal = true;
    }

    closeModal(): void {
        this.showModal = false;
    }

    // ==========================
    // SAVE / DELETE
    // ==========================
    saveDepense(): void {
        if (this.isEditing) {
            this.api.updateDepense(this.currentDepense.id!, this.currentDepense).subscribe({
                next: (updated) => {
                    this.depenses.update(list =>
                        list.map(d => d.id === updated.id ? updated : d)
                    );
                    this.rafraichir();
                    this.closeModal();
                },
                error: (err) => console.error(err)
            });
        } else {
            this.api.createDepense(this.currentDepense).subscribe({
                next: (created) => {
                    this.depenses.update(list => [...list, created]);
                    this.rafraichir();
                    this.closeModal();
                },
                error: (err) => console.error(err)
            });
        }
    }

    deleteDepense(id: number): void {
        if (!confirm('Supprimer cette dépense ?')) return;

        this.api.deleteDepense(id).subscribe({
            next: () => {
                this.depenses.update(list => list.filter(d => d.id !== id));
                this.rafraichir();
            },
            error: (err) => console.error(err)
        });
    }

    // ==========================
    // REFRESH
    // ==========================
    private rafraichir(): void {
        if (this.typeFiltre === 'mois') this.chargerMois();
        else if (this.typeFiltre === 'annee') this.chargerAnnee();
        else if (this.typeFiltre === 'periode') this.chargerPeriode();
        else if (this.typeFiltre === 'semaine') this.chargerSemaine();
        else this.loadDepenses();
    }
}