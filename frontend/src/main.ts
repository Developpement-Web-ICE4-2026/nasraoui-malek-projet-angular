import { bootstrapApplication } from '@angular/platform-browser';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter, withInMemoryScrolling, type Routes } from '@angular/router';
import { About } from './app/about';
import { AccountPage } from './app/account-page/account-page';
import { AppointmentManagement } from './app/appointment-management/appointment-management';
import { authGuard, roleGuard, staffGuard } from './app/auth.guard';
import { BookingPage } from './app/booking-page/booking-page';
import { authInterceptor, sessionErrorInterceptor } from './app/auth.interceptor';
import { ServiceDetail } from './app/service-detail';
import { App } from './app/app';
import { LabOverview } from './app/lab-overview';
import { ServiceManagement } from './app/service-management/service-management';
import { SignIn } from './app/sign-in/sign-in';
import { UserManagement } from './app/user-management/user-management';
import { CaseBoard } from './app/case-board';
import { CaseDetailPage } from './app/case-detail';
import { environment } from './environments/environment';

const publicRoutes: Routes = [
  { path: '', component: LabOverview },
  { path: 'laboratoire', component: About },
  { path: 'services/:slug', component: ServiceDetail },
];
const privateRoutes: Routes = [
  { path: 'connexion', component: SignIn },
  { path: 'admin/login', redirectTo: 'connexion' },
  { path: 'compte', component: AccountPage, canActivate: [authGuard] },
  { path: 'dossiers', component: CaseBoard, canActivate: [roleGuard('CLIENT')] },
  { path: 'dossiers/:id', component: CaseDetailPage, canActivate: [roleGuard('CLIENT')] },
  { path: 'rendez-vous', component: BookingPage, canActivate: [roleGuard('USER', 'CLIENT')] },
  { path: 'admin/services', component: ServiceManagement, canActivate: [staffGuard] },
  { path: 'admin/rendez-vous', component: AppointmentManagement, canActivate: [staffGuard] },
  { path: 'admin/utilisateurs', component: UserManagement, canActivate: [staffGuard] },
  { path: 'admin/dossiers', component: CaseBoard, canActivate: [staffGuard] },
  { path: 'admin/dossiers/:id', component: CaseDetailPage, canActivate: [staffGuard] },
];

bootstrapApplication(App, {
  providers: [provideHttpClient(withInterceptors([authInterceptor, sessionErrorInterceptor])), provideRouter([
    ...publicRoutes,
    ...(environment.publicPreview ? [] : privateRoutes),
    { path: '**', redirectTo: '' },
  ], withInMemoryScrolling({ anchorScrolling: 'enabled', scrollPositionRestoration: 'enabled' }))],
}).catch(error => console.error(error));
