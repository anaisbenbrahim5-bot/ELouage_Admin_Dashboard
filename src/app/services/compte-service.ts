import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';

@Service()
export class CompteService {
    private http = inject(HttpClient);
    private base = 'http://localhost:8081/api/admin';

    //us05
    listerPassagers(statut?: string) {
        let params = new HttpParams();
        if (statut) params = params.set('statut', statut);
        return this.http.get<any[]>(`${this.base}/passagers`, { params })
    }
    detailPassager(id: number) {
        return this.http.get<any>(`${this.base}/passagers/${id}`);
    }
    detailLouagiste(id: number) {
        return this.http.get<any>(`${this.base}/louagistes/${id}`);
    }
    // US07 (passager ou louagiste)
    suspendre(id: number, motif: string) {
        return this.http.put<any>(`${this.base}/comptes/${id}/suspension`, { motif });
    }

    reactiver(id: number) {
        return this.http.put<any>(`${this.base}/comptes/${id}/reactivation`, {});
    }

}
