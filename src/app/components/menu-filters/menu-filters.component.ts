import { Component } from '@angular/core';
import { CategoryId } from '../../models/product.model';
import { CatalogService } from '../../services/catalog.service';
import { MenuStateService } from '../../services/menu-state.service';

@Component({
  selector: 'app-menu-filters',
  templateUrl: './menu-filters.component.html',
})
export class MenuFiltersComponent {
  readonly categories: ReturnType<CatalogService['getMenuFilters']>;

  constructor(
    readonly menuState: MenuStateService,
    catalog: CatalogService,
  ) {
    this.categories = catalog.getMenuFilters();
  }

  updateSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.menuState.setQuery(input.value);
  }

  setFilter(filter: CategoryId): void {
    this.menuState.setFilter(filter);
  }
}
