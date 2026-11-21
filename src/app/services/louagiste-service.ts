import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';

@Service()
export class LouagisteService {
  private http = inject(HttpClient);
  private base = 'http://localhost:8081/api';

  lister() {
    return this.http.get<any[]>(`${this.base}/admin/louagistes`);
  }

  fichier(documentId: number) {
    return this.http.get(`${this.base}/admin/documents/${documentId}/fichier`, {
      responseType: 'blob',
    });
  }

  valider(louagisteId: number, ligneIds: number[]) {
    return this.http.put<any>(
      `${this.base}/admin/louagistes/${louagisteId}/validation`,
      { ligneIds }
    );
  }
  detail(id: number) {
    return this.http.get<any>(`${this.base}/admin/louagistes/${id}`);
  }
}
