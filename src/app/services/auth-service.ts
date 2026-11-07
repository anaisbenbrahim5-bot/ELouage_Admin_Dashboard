import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Router } from '@angular/router';

@Service()
export class AuthService {
    private http = inject(HttpClient);
  private router = inject(Router);

  private readonly url = 'http://localhost:8081/api/auth/login';
  private readonly KEY = 'admin_token';

  login(email: string, motDePasse: string) {
    return this.http.post<any>(this.url, { email, motDePasse });
  }

  saveSession(res: any) {
    localStorage.setItem(this.KEY, res.token);
    localStorage.setItem('admin_user', JSON.stringify({
      id: res.id, nom: res.nom, prenom: res.prenom, email: res.email, role: res.role,
    }));
  }

  get token(): string | null {
    return localStorage.getItem(this.KEY);
  }

  get user(): any {
    const u = localStorage.getItem('admin_user');
    return u ? JSON.parse(u) : null;
  }

  isLoggedIn(): boolean {
    const t = this.token;
    if (!t) return false;
    try {
      const payload = JSON.parse(atob(t.split('.')[1]));
      return payload.exp * 1000 > Date.now(); 
    } catch {
      return false;
    }
  }

  logout() {
    localStorage.removeItem(this.KEY);
    localStorage.removeItem('admin_user');
    this.router.navigate(['/login']);
  }
}
