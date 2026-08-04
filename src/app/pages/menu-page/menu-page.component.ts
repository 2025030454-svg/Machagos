import { Component } from '@angular/core';
import { MenuFiltersComponent } from '../../components/menu-filters/menu-filters.component';
import { ProductGridComponent } from '../../components/product-grid/product-grid.component';
import { MenuStateService } from '../../services/menu-state.service';

@Component({
  selector: 'app-menu-page',
  imports: [MenuFiltersComponent, ProductGridComponent],
  templateUrl: './menu-page.component.html',
})
export class MenuPageComponent {
  constructor(readonly menuState: MenuStateService) {}
}
