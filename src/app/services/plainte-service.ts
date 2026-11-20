import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';

@Service()
export class PlainteService {
    private http = inject(HttpClient);
    private base = 'http://localhost:8081/api/admin/plaintes';

    lister(statut?: string) {
        let params = new HttpParams();
        if (statut) params = params.set('statut', statut);
        return this.http.get<any[]>(this.base, { params });
    }

    nbOuvertes() {
        return this.http.get<{ ouvertes: number }>(`${this.base}/nb-ouvertes`);
    }
    detail(id: number) {
        return this.http.get<any>(`${this.base}/${id}`);
    }

    marquerLue(id: number) {
        return this.http.put<any>(`${this.base}/${id}/lue`, {});
    }
}
