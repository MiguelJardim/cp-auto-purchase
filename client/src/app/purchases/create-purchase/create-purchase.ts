import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDatepickerModule } from '@angular/material/datepicker';

import { PurchasesService } from '../purchases.service';

@Component({
  selector: 'app-create-purchase',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule,
    MatDatepickerModule,
  ],
  templateUrl: './create-purchase.html',
  styleUrl: './create-purchase.scss',
})
export class CreatePurchase {
  private fb = inject(FormBuilder);
  private service = inject(PurchasesService);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);

  form = this.fb.group({
    from: ['', Validators.required],
    to: ['', Validators.required],
    travelDate: [null as Date | null, Validators.required],
    departureTime: ['', Validators.required],
    scheduledDate: [null as Date | null, Validators.required],
    scheduledTime: ['', Validators.required],
  });

  submitting = false;

  submit(): void {
    if (this.form.invalid) return;
    this.submitting = true;

    const { from, to, travelDate, departureTime, scheduledDate, scheduledTime } = this.form.value;

    // Format travel date as DD-MM-YYYY for the CP website
    const d = travelDate!;
    const cpDate = `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()}`;

    // Combine scheduled date + time into ISO string
    const sd = new Date(scheduledDate!);
    const [h, m] = scheduledTime!.split(':');
    sd.setHours(Number(h), Number(m), 0, 0);

    this.service
      .create({
        from: from!,
        to: to!,
        date: cpDate,
        departureTime: departureTime!,
        scheduledAt: sd.toISOString(),
      })
      .subscribe({
        next: () => this.router.navigate(['/']),
        error: (err) => {
          this.submitting = false;
          const msg = err?.error?.error ?? 'Failed to schedule purchase.';
          this.snackBar.open(msg, 'Dismiss', { duration: 5000 });
        },
      });
  }
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}
