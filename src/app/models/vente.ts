export interface Vente{

    id?:number,
    numeroVente:number,
    nomProduit:string,
    quantiteVendue:number,
    prixVenteUnitaire:number,
    rabais:number,
    typeRabais :string,
    montantTotal:number,
    dateVente ?:string,
    nomClient:string,
    produitId:number

}