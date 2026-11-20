import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../../services/auth-service';
import { PlainteService } from '../../../services/plainte-service';

@Component({
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  selector: 'app-sidebar-layout',
  styleUrl: './sidebar-layout.css',
  templateUrl: './sidebar-layout.html',
})
export class SidebarLayout implements OnInit {
  auth = inject(AuthService);
  private plaintes = inject(PlainteService);
  private cdr = inject(ChangeDetectorRef);
  plaintesOuvertes = 0;
  
  ngOnInit() {
    this.plaintes.nbOuvertes().subscribe({
      next: r => { this.plaintesOuvertes = r.ouvertes; this.cdr.detectChanges(); },
    });
  }

  logout() {
    this.auth.logout();
  }


}
