import { Component, OnInit, signal } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";

import { Achat } from "../../models/achat";
import { AchatService } from "../../services/achat";
import { Produit } from "../../models/produits";
import { ProduitService } from "../../services/produits";
import { AuthService } from "../../services/auth";

@Component({
    selector: 'app-achats',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule
    ],
    templateUrl: './achats.html',
    styleUrl: './achats.css'
})
export class AchatsComponent implements OnInit {

    // DATA
    achats = signal<Achat[]>([]);

    // ✅ AJOUT : liste des produits pour le sélecteur
    produits = signal<Produit[]>([]);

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
    currentAchat: Achat = this.getDefaultAchat();

    constructor(
        private api: AchatService,
        private produitApi: ProduitService, // ✅ AJOUT
        public authService: AuthService
    ) {}

    ngOnInit(): void {
        this.loadAchats();
        this.loadProduits();   // ✅ AJOUT : charger les produits dès le démarrage
    }

    // ✅ AJOUT : chargement de la liste des produits
    loadProduits(): void {
        this.produitApi.getAllProduits().subscribe({
            next: (data) => this.produits.set(data),
            error: (err) => console.error('Erreur chargement produits', err)
        });
    }

    // ✅ AJOUT : appelé quand l'utilisateur choisit un produit dans le <select>
    // Remplit automatiquement nomProduit et prixAchatUnitaire
    // L'utilisateur ne tape donc jamais le nom à la main
    surChangementProduit(): void {
        const produitSelectionne = this.produits().find(
            p => p.id === this.currentAchat.produitId
        );

        if (produitSelectionne) {
            this.currentAchat.nomProduit = produitSelectionne.nom;
            this.currentAchat.prixAchatUnitaire = produitSelectionne.prixAchat;
            this.calculerMontant();
        }
    }

    // FILTRES
    surChangementFiltre(): void {
        if (this.typeFiltre === 'toutes') {
            this.loadAchats();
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
        this.loadAchats();
    }

    // LOAD DATA
    loadAchats(): void {
        this.api.getAllAchats().subscribe({
            next: (data) => {
                this.achats.set(data);
                this.totalCourant = this.calculTotal(data);
            },
            error: (err) => console.error(err)
        });
    }

    chargerAujourdhui(): void {
        this.api.getAchatsAujourdhui().subscribe({
            next: (data) => {
                this.achats.set(data);
                this.totalCourant = this.calculTotal(data);
            },
            error: (err) => console.error(err)
        });
    }

    chargerSemaine(): void {
        this.api.getAchatsSemaine().subscribe({
            next: (data) => this.achats.set(data),
            error: (err) => console.error(err)
        });

        this.api.getMontantSemaine().subscribe({
            next: (total) => this.totalSemaine = total,
            error: (err) => console.error(err)
        });
    }

    chargerMois(): void {
        this.api.getAchatsMois(this.annee, this.mois).subscribe({
            next: (data) => this.achats.set(data),
            error: (err) => console.error(err)
        });

        this.api.getMontantMois(this.annee, this.mois).subscribe({
            next: (total) => this.totalMois = total,
            error: (err) => console.error(err)
        });
    }

    chargerAnnee(): void {
        this.api.getAchatsAnnee(this.annee).subscribe({
            next: (data) => this.achats.set(data),
            error: (err) => console.error(err)
        });

        this.api.getMontantAnnee(this.annee).subscribe({
            next: (total) => this.totalAnnee = total,
            error: (err) => console.error(err)
        });
    }

    chargerPeriode(): void {
        if (!this.dateDebut || !this.dateFin) {
            alert('Veuillez sélectionner les deux dates');
            return;
        }

        this.api.getAchatsPeriode(this.dateDebut, this.dateFin).subscribe({
            next: (data) => this.achats.set(data),
            error: (err) => console.error(err)
        });

        this.api.getMontantPeriode(this.dateDebut, this.dateFin).subscribe({
            next: (total) => this.totalPeriode = total,
            error: (err) => console.error(err)
        });
    }

    // TOTAL ACTUEL
    getTotalActuel(): number {
        switch (this.typeFiltre) {
            case 'semaine': return this.totalSemaine;
            case 'mois': return this.totalMois;
            case 'annee': return this.totalAnnee;
            case 'periode': return this.totalPeriode;
            default: return this.totalCourant;
        }
    }

    private calculTotal(data: Achat[]): number {
        return data.reduce((sum, a) => sum + (a.montantTotal || 0), 0);
    }

    // MODAL
    private getDefaultAchat(): Achat {
        return {
            numeroAchat: 0,
            fournisseur: '',
            nomProduit: '',
            quantiteAchetee: 0,
            prixAchatUnitaire: 0,
            montantTotal: 0,
            dateAchat: new Date().toISOString().split('T')[0],
            produitId: 0
        };
    }

    openAddModal(): void {
        this.isEditing = false;
        this.currentAchat = this.getDefaultAchat();
        this.showModal = true;
    }

    openEditModal(achat: Achat): void {
        this.isEditing = true;
        this.currentAchat = { ...achat };
        this.showModal = true;
    }

    closeModal(): void {
        this.showModal = false;
    }

    // CALCUL AUTOMATIQUE DU MONTANT TOTAL
    calculerMontant(): void {
        const qte = this.currentAchat.quantiteAchetee || 0;
        const prix = this.currentAchat.prixAchatUnitaire || 0;
        this.currentAchat.montantTotal = qte * prix;
    }

    // SAVE / DELETE
    saveAchat(): void {
        // ✅ AJOUT : sécurité, on bloque si aucun produit n'a été sélectionné
        if (!this.currentAchat.produitId) {
            alert('Veuillez sélectionner un produit.');
            return;
        }

        if (this.isEditing) {
            this.api.updateAchat(this.currentAchat.id!, this.currentAchat).subscribe({
                next: (updated) => {
                    this.achats.update(list =>
                        list.map(a => a.id === updated.id ? updated : a)
                    );
                    this.rafraichir();
                    this.closeModal();
                },
                error: (err) => console.error(err)
            });
        } else {
            this.api.createAchat(this.currentAchat).subscribe({
                next: (created) => {
                    this.achats.update(list => [...list, created]);
                    this.rafraichir();
                    this.closeModal();
                },
                error: (err) => console.error(err)
            });
        }
    }

    deleteAchat(id: number): void {
        if (!confirm('Supprimer cet achat ?')) return;

        this.api.deleteAchat(id).subscribe({
            next: () => {
                this.achats.update(list => list.filter(a => a.id !== id));
                this.rafraichir();
            },
            error: (err) => console.error(err)
        });
    }

    // REFRESH
    private rafraichir(): void {
        if (this.typeFiltre === 'mois') this.chargerMois();
        else if (this.typeFiltre === 'annee') this.chargerAnnee();
        else if (this.typeFiltre === 'periode') this.chargerPeriode();
        else if (this.typeFiltre === 'semaine') this.chargerSemaine();
        else if (this.typeFiltre === 'aujourdhui') this.chargerAujourdhui();
        else this.loadAchats();
    }
}