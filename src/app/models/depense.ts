export interface Depense{
    	
	
	 id?:number, //om met le point d'interrogation parceque l'id est optionnel quand meme c'est l'autoIncrement 
	
	libelle:string, 
	
	description:string,
	
	montant:number,
	
	categorie:string,
	
	
	dateDepense?:string; // et ici la date dans la backend nous avons utilises LocalDate.now()
	
}