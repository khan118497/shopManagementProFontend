import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ProduitService } from '../../services/produits';
import { Produit } from '../../models/produits';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-produits',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './produits.html',
  styleUrl: './produits.css'
})
export class ProduitComponent implements OnInit {

  // ==========================
  // SIGNAL
  // ==========================

  produits = signal<Produit[]>([]);

  // ==========================
  // RECHERCHE
  // ==========================

  searchTerm = '';

  searchType: 'nom' | 'categorie' | 'code' = 'nom';

  // ==========================
  // MODAL
  // ==========================

  showModal = false;

  isEditing = false;

  currentProduit: Produit = this.getDefaultProduit();

  constructor(
    private api: ProduitService,
    public authService: AuthService
  ) {}

  ngOnInit(): void {

    this.loadProduits();

  }

  // ==========================
  // CHARGEMENT
  // ==========================

  loadProduits(): void {

    this.api.getAllProduits().subscribe({

      next: (data) => {

        this.produits.set(data);

      },

      error: (err) => {

        console.error(err);

      }

    });

  }

  // ==========================
  // RECHERCHE
  // ==========================

  search(): void {

    if (!this.searchTerm.trim()) {

      this.loadProduits();

      return;

    }

    this.api.search(this.searchType, this.searchTerm).subscribe({

      next: (data) => {

        if (Array.isArray(data)) {

          this.produits.set(data);

        } else {

          // recherche par code retourne un seul produit
          this.produits.set([data]);

        }

      },

      error: (err) => {

        console.error(err);

      }

    });

  }

  // ==========================
  // AJOUT
  // ==========================

  openAddModal(): void {

    this.isEditing = false;

    this.currentProduit = this.getDefaultProduit();

    this.showModal = true;

  }

  // ==========================
  // MODIFICATION
  // ==========================

  openEditModal(produit: Produit): void {

    this.isEditing = true;

    this.currentProduit = { ...produit };

    this.showModal = true;

  }

  // ==========================
  // FERMER
  // ==========================

  closeModal(): void {

    this.showModal = false;

  }

  // ==========================
  // SAUVEGARDE
  // ==========================

  saveProduit(): void {

    if (this.isEditing) {

      this.api.updateProduit(
        this.currentProduit.id!,
        this.currentProduit
      ).subscribe({

        next: (updated) => {

          this.produits.update(list =>

            list.map(p =>

              p.id === updated.id ? updated : p

            )

          );

          this.closeModal();

        },

        error: err => console.error(err)

      });

    } else {

      this.api.createProduit(this.currentProduit).subscribe({

        next: (created) => {

          this.produits.update(list => [

            ...list,

            created

          ]);

          this.closeModal();

        },

        error: err => console.error(err)

      });

    }

  }

  // ==========================
  // SUPPRESSION
  // ==========================

  deleteProduit(id: number): void {

    if (!confirm('Voulez-vous supprimer ce produit ?')) {

      return;

    }

    this.api.deleteProduit(id).subscribe({

      next: () => {

        this.produits.update(list =>

          list.filter(p => p.id !== id)

        );

      },

      error: err => console.error(err)

    });

  }

  // ==========================
  // PRODUIT VIDE
  // ==========================

  private getDefaultProduit(): Produit {

    return {

      code: '',

      nom: '',

      categorie: '',

      description: '',

      prixAchat: 0,

      prixVente: 0,

      quantiteStock: 0,

      seuilMinimalStock: 0,

      dateAjout: new Date()

    };

  }

}