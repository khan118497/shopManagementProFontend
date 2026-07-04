import { Component, OnInit, signal } from "@angular/core";
import { Vente } from "../../models/vente";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { VenteService } from "../../services/ventes";
import { Produit } from "../../models/produits";
import { ProduitService } from "../../services/produits";
import { AuthService } from "../../services/auth";

@Component({
    selector: 'app-ventes',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule
    ],
    templateUrl: './ventes.html',
    styleUrl: './ventes.css'
})
export class VentesComponent implements OnInit {

    ventes = signal<Vente[]>([]);
    // =============================
        // FILTRES
        // =============================

        typeFiltre = 'toutes';

        annee?: number;
        mois?: number;

        dateDebut = '';
        dateFin = '';

        // =============================
        // KPI
        // =============================

        montantActuel = signal<number>(0);

    // ✅ AJOUT : liste des produits pour le sélecteur
    produits = signal<Produit[]>([]);

    showModal = false;
    isEditing = false;
    currentVente: Vente = this.getDefaultVente();

    constructor(
        private api: VenteService,
        private produitApi: ProduitService, // ✅ AJOUT
        public authService: AuthService
    ) { }

    ngOnInit(): void {
        console.log('Ventes chargées avec succès');
        this.loadVentes();
        this.reinitialiserFiltres();
        this.loadProduits();   // ✅ AJOUT
    }
    getTotalActuel(): number {

    return this.montantActuel();

}
surChangementFiltre(): void {

    switch (this.typeFiltre) {

        case 'toutes':
            this.reinitialiserFiltres();
            break;

        case 'aujourdhui':
            this.chargerAujourdhui();
            break;

        case 'semaine':
            this.chargerSemaine();
            break;

    }

}
executerRecherche(): void {

    switch (this.typeFiltre) {

        case 'mois':
            this.chargerMois();
            break;

        case 'annee':
            this.chargerAnnee();
            break;

        case 'periode':
            this.chargerPeriode();
            break;

    }

}
reinitialiserFiltres(): void {

    this.typeFiltre = 'toutes';

    this.annee = undefined;
    this.mois = undefined;

    this.dateDebut = '';
    this.dateFin = '';

    this.loadVentes();

}

    // ✅ AJOUT : chargement de la liste des produits
    loadProduits(): void {
        this.produitApi.getAllProduits().subscribe({
            next: (data) => this.produits.set(data),
            error: (err) => console.error('Erreur chargement produits', err)
        });
    }

    // ✅ AJOUT : appelé quand l'utilisateur choisit un produit dans le <select>
    // Remplit automatiquement nomProduit et prixVenteUnitaire
    surChangementProduit(): void {

    const produitSelectionne = this.produits().find(
        p => p.id === this.currentVente.produitId
    );

    if (!produitSelectionne) return;

    this.currentVente.nomProduit = produitSelectionne.nom;
    this.currentVente.prixVenteUnitaire = produitSelectionne.prixVente;

    this.calculerMontant();
}

    // ✅ AJOUT : calcul automatique du montant total (quantité × prix − rabais)
    calculerMontant(): void {
        const qte = this.currentVente.quantiteVendue || 0;
        const prix = this.currentVente.prixVenteUnitaire || 0;
        const rabais = this.currentVente.rabais || 0;

        let montant = qte * prix;

        if (this.currentVente.typeRabais === 'POURCENTAGE') {
            montant = montant - (montant * rabais / 100);
        } else {
            montant = montant - rabais;
        }

        this.currentVente.montantTotal = montant > 0 ? montant : 0;
    }

loadVentes(): void {
    this.api.getAllVente().subscribe({
        next: data => {

            this.ventes.set(data);

            this.montantActuel.set(
                data.reduce((s, v) => s + (v.montantTotal ?? 0), 0)
            );

        },
        error: err => console.error(err)
    });
}
chargerAujourdhui(): void {

    this.api.ventesAujourdhui().subscribe({
        next: data => this.ventes.set(data)
    });

    this.api.getMontantJour().subscribe({
        next: montant => this.montantActuel.set(montant ?? 0)
    });

}
chargerSemaine(): void {

    this.api.ventesSemaine().subscribe({
        next: data => this.ventes.set(data)
    });

    this.api.getMontantSemaine().subscribe({
        next: montant => this.montantActuel.set(montant ?? 0)
    });

}
chargerMois(): void {

    if (!this.annee || !this.mois) return;

    this.api.ventesMois(this.annee, this.mois).subscribe({
        next: data => this.ventes.set(data)
    });

    this.api.getMontantMois(this.annee, this.mois).subscribe({
        next: montant => this.montantActuel.set(montant ?? 0)
    });

}
chargerAnnee(): void {

    if (!this.annee) return;

    this.api.ventesAnnee(this.annee).subscribe({
        next: data => this.ventes.set(data)
    });

    this.api.getMontantAnnee(this.annee).subscribe({
        next: montant => this.montantActuel.set(montant ?? 0)
    });

}
chargerPeriode(): void {

    if (!this.dateDebut || !this.dateFin) return;

    this.api.ventesPeriode(this.dateDebut, this.dateFin).subscribe({
        next: data => this.ventes.set(data)
    });

    this.api.getMontantPeriode(this.dateDebut, this.dateFin).subscribe({
        next: montant => this.montantActuel.set(montant ?? 0)
    });

}

    // ─── Ouvrir le modal pour l'ajout ───
    openAddModal(): void {
        this.isEditing = false;
        this.currentVente = this.getDefaultVente();
        this.showModal = true;
    }

    // ─── Ouvrir le modal pour modification ───
    openEditModal(vente: Vente): void {
        this.isEditing = true;
        this.currentVente = { ...vente };
        this.showModal = true;
    }

    // ─── Fermeture du modal ───
    closeModal(): void {
        this.showModal = false;
    }

    // ─── Sauvegarde (ajout ou modification) ───
   saveVente(): void {

    if (!this.currentVente.produitId || this.currentVente.produitId <= 0) {
        alert('Veuillez sélectionner un produit.');
        return;
    }

    if (this.isEditing) {

        this.api.updateVente(this.currentVente.id!, this.currentVente).subscribe({
            next: (updated: Vente) => {

                this.ventes.update(list =>
                    list.map(v => v.id === updated.id ? updated : v)
                );

                this.closeModal();
            }
        });

    } else {

        this.api.createVente(this.currentVente).subscribe({
            next: (created: Vente) => {

                this.ventes.update(list => [...list, created]);
                this.closeModal();

            }
        });

    }
}

    // ─── Suppression ───
    deleteVente(id: number): void {
        if (confirm('Voulez-vous vraiment supprimer cette vente ?')) {
            this.api.deleteVente(id).subscribe({
                next: () => {
                    this.ventes.update(list => list.filter(v => v.id !== id));
                },
                error: (err) => console.error('Erreur suppression :', err)
            });
        }
    }

    // ─── Valeur par défaut d'une vente ───
    private getDefaultVente(): Vente {
        return {
            numeroVente: 0,
            nomProduit: "",
            quantiteVendue: 0,
            prixVenteUnitaire: 0,
            rabais: 0,
            typeRabais: "MONTANT",
            montantTotal: 0,
            dateVente: "",
            nomClient: "",
            produitId: 0,
        };
    }
}