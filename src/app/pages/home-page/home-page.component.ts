import { Component } from '@angular/core';
import { FeaturesComponent } from '../../components/features/features.component';
import { HeroComponent } from '../../components/hero/hero.component';
import { ProductGridComponent } from '../../components/product-grid/product-grid.component';
import { TestimonialsComponent } from '../../components/testimonials/testimonials.component';
import { MenuStateService } from '../../services/menu-state.service';

@Component({
  selector: 'app-home-page',
  imports: [HeroComponent, FeaturesComponent, ProductGridComponent, TestimonialsComponent],
  templateUrl: './home-page.component.html',
})
export class HomePageComponent {
  constructor(readonly menuState: MenuStateService) {}
}
