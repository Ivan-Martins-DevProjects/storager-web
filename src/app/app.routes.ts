import { Routes } from '@angular/router';
import { LoginPage } from './modules/login/login-page';
import { DashboardPage } from './modules/dashboard/dashboard-page';
import { Stock } from './modules/stock/stock';
import { StockDetail } from './modules/stock/stock-detail/stock-detail';
import { CountingPage } from './modules/counting/counting-page';
import { CategoriesPage } from './modules/settings/categories/categories-page';
import { UsersPage } from './modules/settings/users/users-page';
import { OrganizationPage } from './modules/settings/organization/organization-page';
import { NotificationsPage } from './modules/settings/notifications/notifications-page';
import { RecoveryPage } from './modules/recovery/recovery-page';
import { VerificationPage } from './modules/verification/verification-page';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginPage },
  { path: 'recuperar-senha', component: RecoveryPage },
  { path: 'verificar-email', component: VerificationPage },
  { path: 'dashboard', component: DashboardPage },
  { path: 'estoque', component: Stock },
  { path: 'estoque/:id', component: StockDetail },
  { path: 'contagem', component: CountingPage },
  { path: 'historico', component: CountingPage },
  { path: 'configuracoes/categorias', component: CategoriesPage },
  { path: 'configuracoes/usuarios', component: UsersPage },
  { path: 'configuracoes/notificacoes', component: NotificationsPage },
  { path: 'configuracoes/empresa', component: OrganizationPage },
];
