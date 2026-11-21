import { DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CompteService } from '../../../services/compte-service';

@Component({
  imports: [FormsModule, DatePipe],
  selector: 'app-passager-component',
  styleUrl: './passager-component.css',
  templateUrl: './passager-component.html',
})
export class PassagerComponent implements OnInit {
  private api = inject(CompteService);
  private cdr = inject(ChangeDetectorRef);

  passagers: any[] = [];
  statusFilter = 'all';
  recherche = '';

  selected: any = null;
  loading = false;
  saving = false;
  errorMessage = '';
  successMessage = '';

  showSuspend = false;
  motif = '';

  ngOnInit() {
    this.charger();
  }

  // ---------- liste (US05) ----------
  get activeCount() { return this.passagers.filter(p => p.statut === 'ACTIF').length; }
  get suspendedCount() { return this.passagers.filter(p => p.statut === 'SUSPENDU').length; }

  get filtered() {
    const q = this.recherche.trim().toLowerCase();
    return this.passagers.filter(p =>
      (this.statusFilter === 'all' || p.statut === this.statusFilter) &&
      (!q || `${p.prenom} ${p.nom} ${p.email}`.toLowerCase().includes(q))
    );
  }

  charger() {
    this.loading = true;
    this.api.listerPassagers().subscribe({
      next: d => { this.passagers = d; this.loading = false; this.cdr.detectChanges(); },
      error: err => {
        this.errorMessage = this.erreur(err, 'Impossible de charger les passagers.');
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

    setFilter(v: string) { this.statusFilter = v; }

  // ---------- détail ----------
  openPassager(p: any) {
    this.errorMessage = '';
    this.successMessage = '';
    this.api.detailPassager(p.id).subscribe({
      next: d => { this.selected = d; this.cdr.detectChanges(); },
      error: err => {
        this.errorMessage = this.erreur(err, 'Impossible de charger le détail.');
        this.cdr.detectChanges();
      },
    });
  }

    closePassager() {
    this.selected = null;
    this.showSuspend = false;
    this.motif = '';
  }

  // ---------- suspension / réactivation (US07) ----------
  ouvrirSuspension() {
    this.motif = '';
    this.errorMessage = '';
    this.showSuspend = true;
  }

  fermerSuspension() {
    this.showSuspend = false;
  }

    confirmerSuspension() {
    if (!this.selected || !this.motif.trim()) return;
    const id = this.selected.id;
    this.saving = true;
    this.api.suspendre(id, this.motif.trim()).subscribe({
      next: res => {
        this.successMessage =
          `Compte suspendu. ${res.reservationsAnnulees ?? 0} réservation(s) à venir annulée(s).`;
        this.saving = false;
        this.showSuspend = false;
        this.rafraichir(id);
      },
      error: err => {
        this.errorMessage = this.erreur(err, 'La suspension a échoué.');
        this.saving = false;
        this.showSuspend = false;
        this.cdr.detectChanges();
      },
    });
  }

    reactiver() {
    if (!this.selected) return;
    const id = this.selected.id;
    this.saving = true;
    this.api.reactiver(id).subscribe({
      next: () => {
        this.successMessage = 'Compte réactivé.';
        this.saving = false;
        this.rafraichir(id);
      },
      error: err => {
        this.errorMessage = this.erreur(err, 'La réactivation a échoué.');
        this.saving = false;
        this.cdr.detectChanges();
      },
    });
  }

    private rafraichir(id: number) {
    this.charger();
    this.api.detailPassager(id).subscribe({
      next: d => { this.selected = d; this.cdr.detectChanges(); },
    });
  }

  // ---------- libellés ----------
  statutLabel(s: string) {
    return s === 'ACTIF' ? 'Actif' : s === 'SUSPENDU' ? 'Suspendu' : 'En attente';
  }

  reservationLabel(s: string) {
    const l: any = {
      CONFIRMEE: 'Confirmée', 
      PRESENTE: 'Présente', 
      EMBARQUEE: 'Embarquée',
      ANNULEE: 'Annulée', 
      ABSENT: 'Absent', 
      EN_ATTENTE: "Liste d'attente",
      PROPOSEE: 'Place proposée',
    };
    return l[s] ?? s;
  }

    typePlainteLabel(t: string) {
    const l: any = {
      RETARD: 'Retard', COMPORTEMENT: 'Comportement', VEHICULE: 'Véhicule',
      SECURITE: 'Sécurité', AUTRE: 'Autre',
    };
    return l[t] ?? t;
  }

  plainteStatutLabel(s: string) {
    return s === 'LUE' ? 'Lue' : 'Ouverte';
  }

  private erreur(err: any, defaut: string): string {
    return err?.error?.message ?? err?.error?.erreur ?? defaut;
  }
}
