export type CategoryId = 'all' | 'bebidas-lacteas' | 'bebidas-italianas' | 'icee' | 'toppings-extras';
export type ProductCategoryId = Exclude<CategoryId, 'all'>;

export type PreparationOptionId = 'EN_LAS_ROCAS' | 'FRAPPEADA' | 'SIN_HIELO';

export interface Product {
  id: string;
  name: string;
  description: string;
  categoryId: ProductCategoryId;
  price: number;
  image: string;
  available: boolean;
  customizable: boolean;
  featured: boolean;
  tag: string;
  preparationOptions: PreparationOptionId[];
  sortOrder: number;
  color: string;
  baseToppingIds: string[];
  allowsMilkChoice: boolean;
  allowsEspressoShot: boolean;
}
