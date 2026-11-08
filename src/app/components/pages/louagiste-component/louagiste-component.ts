import { ChangeDetectorRef, Component, inject, OnDestroy, OnInit } from '@angular/core';
import { LouagisteService } from '../../../services/louagiste-service';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { LigneService } from '../../../services/ligne-service';
import { Ligne } from '../../../models/ligne';

@Component({
  imports: [],
  selector: 'app-louagiste-component',
  styleUrl: './louagiste-component.css',
  templateUrl: './louagiste-component.html',
})
export class LouagisteComponent implements OnInit, OnDestroy {
  private api = inject(LouagisteService);
  private ligneService = inject(LigneService);
  private sanitizer = inject(DomSanitizer);
  private cdr = inject(ChangeDetectorRef);

  demandes: any[] = [];
  lignes: Ligne[] = [];
  statusFilter = 'all';

  selected: any = null;        
  selectedDoc: any = null;
  selectedLignes: number[] = [];

  previewUrl: SafeResourceUrl | null = null;
  private rawUrl: string | null = null;

  loading = false;
  saving = false;
  errorMessage = '';
  successMessage = '';

  ngOnInit() {
    this.charger();
    this.ligneService.getLignes().subscribe({
      next: l => {
        this.lignes = l;
        this.cdr.detectChanges();
      },
      error: () => {
        this.errorMessage = 'Impossible de charger les lignes.';
        this.cdr.detectChanges();
      },
    });
  }

  ngOnDestroy() {
    this.libererApercu();
  }

  // ---------- list ----------
  get pendingCount() {
    return this.demandes.filter(d => d.statut === 'EN_ATTENTE').length;
  }
  get validatedCount() {
    return this.demandes.filter(d => d.statut === 'ACTIF').length;
  }
  get filteredDemandes() {
    return this.statusFilter === 'all'
      ? this.demandes
      : this.demandes.filter(d => d.statut === this.statusFilter);
  }

  charger() {
    this.loading = true;
    this.api.lister().subscribe({
      next: d => {
        this.demandes = d;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.errorMessage = 'Impossible de charger les demandes.';
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  setFilter(value: string) {
    this.statusFilter = value;
  }

  // ---------- labels ----------
  statutLabel(s: string) {
    return s === 'EN_ATTENTE' ? 'En attente' : s === 'ACTIF' ? 'Validé' : 'Suspendu';
  }

  typeLabel(t: string) {
    const labels: any = {
      CIN: "Carte d'identité",
      PERMIS: 'Permis',
      CARTE_GRISE: 'Carte grise',
      AUTORISATION_TRANSPORT: 'Autorisation de transport',
    };
    return labels[t] ?? t;
  }

  ligneLabel(l: any) {
    // adjust to the real fields of your Ligne model
    return l.villeDepart && l.villeDestination
      ? `${l.villeDepart} → ${l.villeDestination}`
      : l.villeDestination ?? `Ligne ${l.id}`;
  }

  // ---------- detail ----------
  openDemande(d: any) {
    this.selected = d;
    this.successMessage = '';
    this.errorMessage = '';
    this.selectedLignes = [...(d.lignesAutorisees ?? [])]; 
    this.selectedDoc = null;
    this.libererApercu();
    const docs = d.documents ?? [];
    if (docs.length) this.selectDoc(docs[0]);
  }

  closeDemande() {
    this.selected = null;
    this.selectedDoc = null;
    this.libererApercu();
  }

  selectDoc(doc: any) {
    this.selectedDoc = doc;
    this.libererApercu();
    this.api.fichier(doc.id).subscribe({
      next: blob => {
        this.rawUrl = URL.createObjectURL(blob);
        this.previewUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.rawUrl);
        this.cdr.detectChanges();
      },
      error: () => {
        this.errorMessage = "Impossible d'afficher ce document.";
        this.cdr.detectChanges();
      },
    });
  }

  private libererApercu() {
    if (this.rawUrl) URL.revokeObjectURL(this.rawUrl);
    this.rawUrl = null;
    this.previewUrl = null;
  }

  // ---------- lignes + validation ----------
  isChecked(id: number) {
    return this.selectedLignes.includes(id);
  }

  toggleLigne(id: number) {
    if (this.selected?.statut !== 'EN_ATTENTE') return;
    this.selectedLignes = this.isChecked(id)
      ? this.selectedLignes.filter(x => x !== id)
      : [...this.selectedLignes, id];
  }

  validateCompte() {
    if (!this.selected) return;
    this.saving = true;
    this.errorMessage = '';
    const nom = `${this.selected.prenom} ${this.selected.nom}`;
    const count = this.selectedLignes.length;

    this.api.valider(this.selected.id, this.selectedLignes).subscribe({
      next: () => {
        this.successMessage = `${nom} est validé et autorisé sur ${count} ligne(s).`;
        this.saving = false;
        this.closeDemande();
        this.charger(); 
        this.cdr.detectChanges();
      },
      error: err => {
        this.errorMessage = err.error?.message ?? 'La validation a échoué.';
        this.saving = false;
        this.cdr.detectChanges();
      },
    });
  }
}