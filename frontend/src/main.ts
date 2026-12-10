import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { App } from './app/app';
import { LabOverview } from './app/lab-overview';

bootstrapApplication(App, {
  providers: [provideRouter([
    { path: '', component: LabOverview },
    { path: '**', redirectTo: '' },
  ])],
}).catch(error => console.error(error));
