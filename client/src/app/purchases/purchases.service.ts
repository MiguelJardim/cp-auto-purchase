import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Purchase, CreatePurchaseDto } from './purchase.model';

@Injectable({ providedIn: 'root' })
export class PurchasesService {
  private readonly apiUrl = '/api/purchases';

  constructor(private http: HttpClient) {}

  getAll(): Observable<Purchase[]> {
    return this.http.get<Purchase[]>(this.apiUrl);
  }

  create(dto: CreatePurchaseDto): Observable<Purchase> {
    return this.http.post<Purchase>(this.apiUrl, dto);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

}
