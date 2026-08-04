import { computed, inject, Injectable, signal } from '@angular/core';
import { CategoryId } from '../models/product.model';
import { CatalogService } from './catalog.service';
import { StorageService } from './storage.service';

@Injectable({ providedIn: 'root' })
export class MenuStateService {
  private readonly catalog = inject(CatalogService);
  private readonly storage = inject(StorageService);
  private readonly favoritesKey = 'machagos-favorites';
  readonly products = this.catalog.getAvailableProducts();
  readonly filter = signal<CategoryId>('all');
  readonly query = signal('');
  readonly favorites = signal<string[]>(this.storage.get<string[]>(this.favoritesKey, []));
  readonly featuredProducts = computed(() => this.catalog.getFeaturedProducts());
  readonly filteredProducts = computed(() => {
    return this.catalog.searchProducts(this.query(), this.filter());
  });

  setFilter(filter: CategoryId): void {
    this.filter.set(filter);
  }

  setQuery(query: string): void {
    this.query.set(query);
  }

  toggleFavorite(productId: string): void {
    const favorites = this.favorites();
    const updated = favorites.includes(productId)
      ? favorites.filter((favorite) => favorite !== productId)
      : [...favorites, productId];

    this.favorites.set(updated);
    this.storage.set(this.favoritesKey, updated);
  }

  isFavorite(productId: string): boolean {
    return this.favorites().includes(productId);
  }
}
