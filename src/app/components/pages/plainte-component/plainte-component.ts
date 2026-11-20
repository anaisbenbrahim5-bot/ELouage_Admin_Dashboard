import { DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { PlainteService } from '../../../services/plainte-service';

@Component({
  imports: [DatePipe],
  selector: 'app-plainte-component',
  styleUrl: './plainte-component.css',
  templateUrl: './plainte-component.html',
})
export class PlainteComponent implements OnInit {
  private api = inject(PlainteService);
  private cdr = inject(ChangeDetectorRef);

  plaintes: any[] = [];
  statusFilter = 'all';
  selected: any = null;

  loading = false;
  saving = false;
  errorMessage = '';

  ngOnInit() {
    this.charger();
  }

  get ouvertesCount() { return this.plaintes.filter(p => p.statut === 'OUVERTE').length; }
  get luesCount() { return this.plaintes.filter(p => p.statut === 'LUE').length; }
  get filtered() {
    return this.statusFilter === 'all'
      ? this.plaintes
      : this.plaintes.filter(p => p.statut === this.statusFilter);
  }
  charger() {
    this.loading = true;
    this.api.lister().subscribe({
      next: d => { this.plaintes = d; this.loading = false; this.cdr.detectChanges(); },
      error: err => {
        this.errorMessage = this.erreur(err, 'Impossible de charger les plaintes.');
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  setFilter(v: string) { this.statusFilter = v; }

  open(p: any) {
    this.errorMessage = '';
    this.selected = p;
  }

  close() {
    this.selected = null;
  }

  marquerLue() {
    if (!this.selected) return;
    this.saving = true;
    this.api.marquerLue(this.selected.id).subscribe({
      next: maj => {
        this.selected = maj;
        this.plaintes = this.plaintes.map(p => (p.id === maj.id ? maj : p));
        this.saving = false;
        this.cdr.detectChanges();
      },
      error: err => {
        this.errorMessage = this.erreur(err, 'Action impossible.');
        this.saving = false;
        this.cdr.detectChanges();
      },
    });
  }

  typeLabel(t: string) {
    const l: any = {
      RETARD: 'Retard', COMPORTEMENT: 'Comportement', VEHICULE: 'Véhicule',
      SECURITE: 'Sécurité', AUTRE: 'Autre',
    };
    return l[t] ?? t;
  }

  statutLabel(s: string) {
    return s === 'OUVERTE' ? 'Ouverte' : 'Lue';
  }

  private erreur(err: any, defaut: string): string {
    return err?.error?.message ?? err?.error?.erreur ?? defaut;
  }
}
