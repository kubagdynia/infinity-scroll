import { Routes } from '@angular/router';
import { UsersClassicPageComponent } from './features/users/users-classic-page.component';
import { UsersPageComponent } from './features/users/users-page.component';
import { UsersZorroPageComponent } from './features/users/users-zorro-page.component';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'classic',
  },
  {
    path: 'virtual',
    component: UsersPageComponent,
    title: 'Users - Angular CDK Virtual Scroll',
  },
  {
    path: 'classic',
    component: UsersClassicPageComponent,
    title: 'Users - Classic Infinite Scroll',
  },
  {
    path: 'zorro',
    component: UsersZorroPageComponent,
    title: 'Users - ng-zorro Infinite Scroll',
  },
  {
    path: '**',
    redirectTo: 'classic',
  },
];
