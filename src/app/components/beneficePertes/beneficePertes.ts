import { Component, OnInit, signal } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";

import { BeneficeService } from "../../services/benefices";
import { PerteService } from "../../services/pertes";

@Component({
    selector: 'app-benefices-pertes',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule
    ],
    templateUrl: './beneficePertes.html',
    styleUrl: './beneficePertes.css'
})
export class BeneficesPertesComponent implements OnInit {

    // ==========================
    // DATA
    // ==========================
    benefice = signal<number>(0);
    perte = signal<number>(0);

    typeFiltre: string = 'aujourdhui';

    // Filtres
    annee?: number;
    mois?: number;
    dateDebut = '';
    dateFin = '';

    constructor(
        private beneficeApi: BeneficeService,
        private perteApi: PerteService
    ) {}

    ngOnInit(): void {
        this.chargerAujourdhui();
    }

    // ==========================
    // FILTRES
    // ==========================
    surChangementFiltre(): void {
        if (this.typeFiltre === 'aujourdhui') {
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
        this.typeFiltre = 'aujourdhui';
        this.annee = undefined;
        this.mois = undefined;
        this.dateDebut = '';
        this.dateFin = '';
        this.chargerAujourdhui();
    }

    // ==========================
    // LOAD DATA
    // ==========================
    chargerAujourdhui(): void {
        this.beneficeApi.getBeneficeAujourdhui().subscribe({
            next: (val) => this.benefice.set(val),
            error: (err) => console.error(err)
        });
        this.perteApi.getPerteAujourdhui().subscribe({
            next: (val) => this.perte.set(val),
            error: (err) => console.error(err)
        });
    }

    chargerSemaine(): void {
        this.beneficeApi.getBeneficeSemaine().subscribe({
            next: (val) => this.benefice.set(val),
            error: (err) => console.error(err)
        });
        this.perteApi.getPerteSemaine().subscribe({
            next: (val) => this.perte.set(val),
            error: (err) => console.error(err)
        });
    }

    chargerMois(): void {
        this.beneficeApi.getBeneficeMois(this.annee, this.mois).subscribe({
            next: (val) => this.benefice.set(val),
            error: (err) => console.error(err)
        });
        this.perteApi.getPerteMois(this.annee, this.mois).subscribe({
            next: (val) => this.perte.set(val),
            error: (err) => console.error(err)
        });
    }

    chargerAnnee(): void {
        this.beneficeApi.getBeneficeAnnee(this.annee).subscribe({
            next: (val) => this.benefice.set(val),
            error: (err) => console.error(err)
        });
        this.perteApi.getPerteAnnee(this.annee).subscribe({
            next: (val) => this.perte.set(val),
            error: (err) => console.error(err)
        });
    }

    chargerPeriode(): void {
        if (!this.dateDebut || !this.dateFin) {
            alert('Veuillez sélectionner les deux dates');
            return;
        }

        this.beneficeApi.getBeneficePeriode(this.dateDebut, this.dateFin).subscribe({
            next: (val) => this.benefice.set(val),
            error: (err) => console.error(err)
        });
        this.perteApi.getPertePeriode(this.dateDebut, this.dateFin).subscribe({
            next: (val) => this.perte.set(val),
            error: (err) => console.error(err)
        });
    }
}