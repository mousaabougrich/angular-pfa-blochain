import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class BlockchainService {
  // Utiliser les endpoints par défaut (sans chainId)
  private apiUrl = 'http://localhost:8088/api/blockchain';

  constructor(private http: HttpClient) {}

  getStatus(): Observable<any> {
    return this.http.get(`${this.apiUrl}/status`);
  }

  getTotalTransactions(): Observable<any> {
    return this.http.get(`${this.apiUrl}/total-transactions`);
  }

  updateDifficulty(difficulty: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/difficulty?difficulty=${difficulty}`, {});
  }

  getHeight(): Observable<any> {
    return this.http.get(`${this.apiUrl}/height`);
  }

  validateBlockchain(): Observable<any> {
    return this.http.get(`${this.apiUrl}/validate`);
  }

  checkIntegrity(): Observable<any> {
    return this.http.get(`${this.apiUrl}/integrity`);
  }

  synchronize(): Observable<any> {
    return this.http.post(`${this.apiUrl}/sync`, {});
  }

  getBlocks(): Observable<any> {
    return this.http.get(`${this.apiUrl}/blocks`);
  }

  getPendingTransactions(): Observable<any> {
    return this.http.get(`${this.apiUrl}/transactions/pending`);
  }
}
