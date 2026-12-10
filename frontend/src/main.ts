import { bootstrapApplication } from '@angular/platform-browser';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { About } from './app/about';
import { AdminLogin } from './app/admin-login/admin-login';
import { staffGuard } from './app/auth.guard';
import { demoAuthInterceptor } from './app/auth.interceptor';
import { ServiceDetail } from './app/service-detail';
import { App } from './app/app';
import { LabOverview } from './app/lab-overview';
import { ServiceManagement } from './app/service-management/service-management';

bootstrapApplication(App, {
  providers: [provideHttpClient(withInterceptors([demoAuthInterceptor])), provideRouter([
    { path: '', component: LabOverview },
    { path: 'laboratoire', component: About },
    { path: 'services/:slug', component: ServiceDetail },
    { path: 'admin/login', component: AdminLogin },
    { path: 'admin/services', component: ServiceManagement, canActivate: [staffGuard] },
    { path: '**', redirectTo: '' },
  ], withInMemoryScrolling({ anchorScrolling: 'enabled', scrollPositionRestoration: 'enabled' }))],
}).catch(error => console.error(error));
