import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { businessInfo } from '../../config/business-info';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-hero',
  imports: [RouterLink],
  templateUrl: './hero.component.html',
})
export class HeroComponent {
  readonly business = businessInfo;

  constructor(readonly cart: CartService) {}
}
