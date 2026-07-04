export interface Achat {
  id?: number;
  numeroAchat: number;
  fournisseur: string;
  nomProduit: string;
  quantiteAchetee: number;
  prixAchatUnitaire: number;
  montantTotal: number;
  dateAchat: string;
  produitId: number;
}