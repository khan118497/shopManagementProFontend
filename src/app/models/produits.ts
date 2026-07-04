export interface Produit {
  id?: number;
  code: string;
  nom: string;
  categorie: string;
  description: string;
  prixAchat: number;
  prixVente: number;
  quantiteStock: number;
  seuilMinimalStock: number;
  dateAjout?: Date;
}