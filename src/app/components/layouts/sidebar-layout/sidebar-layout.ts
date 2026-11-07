import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../../services/auth-service';

@Component({
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  selector: 'app-sidebar-layout',
  styleUrl: './sidebar-layout.css',
  templateUrl: './sidebar-layout.html',
})
export class SidebarLayout {
   auth = inject(AuthService);

  logout() {
    this.auth.logout();
  }
}
