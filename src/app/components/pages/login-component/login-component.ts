import { Component, inject } from '@angular/core';
import { AuthService } from '../../../services/auth-service';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  imports: [FormsModule],
  selector: 'app-login-component',
  styleUrl: './login-component.css',
  templateUrl: './login-component.html',
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  email = '';
  motDePasse = '';
  showPassword = false;
  loading = false;
  errorMessage = '';

 onSubmit() {
    if (!this.email || !this.motDePasse) {
      this.errorMessage = 'Veuillez remplir tous les champs.';
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.auth.login(this.email, this.motDePasse).subscribe({
      next: res => {
        if (res.role !== 'ADMIN') {
          this.errorMessage = 'Accès réservé aux administrateurs.';
          this.loading = false;
          return; 
        }
        this.auth.saveSession(res);
        this.router.navigate(['/lignes']);
      },
      error: err => {
        this.errorMessage = err.status === 0
          ? 'Serveur injoignable.'
          : 'Email ou mot de passe incorrect.';
        this.loading = false;
      },
    });
  }
}
