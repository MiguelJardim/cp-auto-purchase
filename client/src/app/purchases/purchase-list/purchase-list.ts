import { Component, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';

import { PurchasesService } from '../purchases.service';
import { Purchase } from '../purchase.model';

@Component({
  selector: 'app-purchase-list',
  imports: [
    RouterLink,
    DatePipe,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
  ],
  templateUrl: './purchase-list.html',
  styleUrl: './purchase-list.scss',
})
export class PurchaseList implements OnInit {
  purchases = signal<Purchase[]>([]);
  loading = signal(true);

  readonly columns = ['from', 'to', 'date', 'departureTime', 'scheduledAt', 'status', 'actions'];

  constructor(private service: PurchasesService) {}

  ngOnInit(): void {
    this.load();
  }

  private load(): void {
    this.loading.set(true);
    this.service.getAll().subscribe({
      next: (data) => {
        this.purchases.set(
          [...data].sort(
            (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          )
        );
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  delete(id: string): void {
    this.service.delete(id).subscribe(() => this.load());
  }
}
