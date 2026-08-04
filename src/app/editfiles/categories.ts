import { Category } from '../models/category.model';

export const CATEGORIES: Category[] = [
  {
    id: 'bebidas-lacteas',
    name: 'Bebidas lácteas',
    description: 'Bebidas cremosas con leche y perla de tapioca',
    active: true,
    sortOrder: 1,
  },
  {
    id: 'bebidas-italianas',
    name: 'Bebidas italianas',
    description: 'Bebidas minerales con perlas explosivas',
    active: true,
    sortOrder: 2,
  },
  {
    id: 'icee',
    name: 'Icee',
    description: 'Bebidas frappeadas tipo ice',
    active: true,
    sortOrder: 3,
  },
  {
    id: 'toppings-extras',
    name: 'Toppings extras',
    description: 'Extras configurables para bebidas',
    active: false,
    sortOrder: 4,
  },
];
