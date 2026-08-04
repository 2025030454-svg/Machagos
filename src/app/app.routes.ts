import { Routes } from '@angular/router';
import { AboutPageComponent } from './pages/about-page/about-page.component';
import { CustomizePageComponent } from './pages/customize-page/customize-page.component';
import { HomePageComponent } from './pages/home-page/home-page.component';
import { MenuPageComponent } from './pages/menu-page/menu-page.component';
import { VisitPageComponent } from './pages/visit-page/visit-page.component';

export const routes: Routes = [
  { path: '', component: HomePageComponent, title: 'Machagos | Inicio' },
  { path: 'menu', component: MenuPageComponent, title: 'Machagos | Menu' },
  { path: 'personaliza', component: CustomizePageComponent, title: 'Machagos | Personaliza' },
  { path: 'nosotros', component: AboutPageComponent, title: 'Machagos | Nosotros' },
  { path: 'visitanos', component: VisitPageComponent, title: 'Machagos | Ubicacion y contacto' },
  { path: '**', redirectTo: '' },
];
