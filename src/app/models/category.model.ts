import { CategoryId, ProductCategoryId } from './product.model';

export interface Category {
  id: ProductCategoryId;
  name: string;
  description: string;
  active: boolean;
  sortOrder: number;
}

export interface MenuFilterCategory {
  id: CategoryId;
  name: string;
  description: string;
  active: boolean;
  sortOrder: number;
}
