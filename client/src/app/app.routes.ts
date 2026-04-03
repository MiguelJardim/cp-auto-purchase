import { Routes } from '@angular/router';
import { PurchaseList } from './purchases/purchase-list/purchase-list';
import { CreatePurchase } from './purchases/create-purchase/create-purchase';

export const routes: Routes = [
  { path: '', component: PurchaseList },
  { path: 'new', component: CreatePurchase },
  { path: '**', redirectTo: '' },
];
