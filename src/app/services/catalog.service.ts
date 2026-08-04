import { Injectable } from '@angular/core';
import { BUSINESS_CONFIG } from '../config/business.config';
import { CATEGORIES } from '../editfiles/categories';
import { CUSTOMIZATION_OPTIONS } from '../editfiles/customization-options';
import { products } from '../editfiles/products';
import { TOPPINGS } from '../editfiles/toppings';
import { Category, MenuFilterCategory } from '../models/category.model';
import { CategoryId, Product } from '../models/product.model';
import { Topping } from '../models/topping.model';

@Injectable({ providedIn: 'root' })
export class CatalogService {
  getProducts(): Product[] {
    return [...products].sort((a, b) => a.sortOrder - b.sortOrder);
  }

  getAvailableProducts(): Product[] {
    return this.getProducts().filter((product) => product.available);
  }

  getFeaturedProducts(): Product[] {
    return this.getAvailableProducts().filter((product) => product.featured).slice(0, 6);
  }

  getProductById(productId: string): Product | undefined {
    return products.find((product) => product.id === productId);
  }

  getProductsByCategory(categoryId: CategoryId): Product[] {
    if (categoryId === 'all') {
      return this.getAvailableProducts();
    }

    return this.getAvailableProducts().filter((product) => product.categoryId === categoryId);
  }

  searchProducts(query: string, categoryId: CategoryId = 'all'): Product[] {
    const normalizedQuery = query.trim().toLowerCase();
    const categoryProducts = this.getProductsByCategory(categoryId);

    if (!normalizedQuery) {
      return categoryProducts;
    }

    return categoryProducts.filter((product) => {
      const categoryName = this.getCategoryName(product.categoryId).toLowerCase();
      return `${product.name} ${product.description} ${categoryName}`.toLowerCase().includes(normalizedQuery);
    });
  }

  getCategories(): Category[] {
    return [...CATEGORIES].filter((category) => category.active).sort((a, b) => a.sortOrder - b.sortOrder);
  }

  getAllCategories(): Category[] {
    return [...CATEGORIES].sort((a, b) => a.sortOrder - b.sortOrder);
  }

  getMenuFilters(): MenuFilterCategory[] {
    return [
      {
        id: 'all',
        name: 'Todos',
        description: 'Todos los productos disponibles',
        active: true,
        sortOrder: 0,
      },
      ...this.getCategories(),
    ];
  }

  getCategoryName(categoryId: CategoryId): string {
    if (categoryId === 'all') {
      return 'Todos';
    }

    return CATEGORIES.find((category) => category.id === categoryId)?.name ?? 'Menú';
  }

  getToppings(): Topping[] {
    return TOPPINGS.filter((topping) => topping.available);
  }

  getToppingById(toppingId: string): Topping | undefined {
    return TOPPINGS.find((topping) => topping.id === toppingId && topping.available);
  }

  getCustomizationOptions(): typeof CUSTOMIZATION_OPTIONS {
    return CUSTOMIZATION_OPTIONS;
  }

  getBusinessConfig(): typeof BUSINESS_CONFIG {
    return BUSINESS_CONFIG;
  }
}
