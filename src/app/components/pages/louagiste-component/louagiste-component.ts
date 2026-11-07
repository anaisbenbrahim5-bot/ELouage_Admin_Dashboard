import { Component } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-louagiste-component',
  styleUrl: './louagiste-component.css',
  templateUrl: './louagiste-component.html',
})
export class LouagisteComponent {
  selected: any = null;      
  selectedDoc: any = null;
  successMessage = '';

  demandes: any[] = [];
  filteredDemandes: any[] = [];
  lignes: string[] = [];

  pendingCount = 0;
  validatedCount = 0;


  setFilter(value: string) {}
  openDemande(d: any) {}
  closeDemande() {}
  initials(nom: string) { return ''; }
  isChecked(ligne: string) { return false; }
  toggleLigne(ligne: string) {}
  validateCompte() {}
}
