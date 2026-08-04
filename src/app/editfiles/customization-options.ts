import {
  DrinkPreparation,
  DrinkType,
  IceLevel,
  MilkType,
  PearlType,
  SugarLevel,
} from '../models/drink-customization.model';
import { TOPPINGS } from './toppings';

export const CUSTOMIZATION_OPTIONS = {
  sizes: [{ id: '16-onzas', name: '16 onzas', extraPrice: 0 }],
  preparations: [
    { id: 'en-las-rocas', name: 'En las rocas', extraPrice: 0 },
    { id: 'frappeada', name: 'Frappeada', extraPrice: 0 },
    { id: 'sin-hielo', name: 'Sin hielo', extraPrice: 0 },
  ],
  pearls: [
    { id: 'tapioca', name: 'Tapioca', extraPrice: 0 },
    { id: 'perlas-explosivas', name: 'Perlas explosivas', extraPrice: 0 },
    { id: 'sin-perlas', name: 'Sin perlas', extraPrice: 0 },
  ],
  milkTypes: ['Leche deslactosada', 'Leche light', 'Sin leche'],
  sugarLevels: ['Sin azúcar', 'Bajo', 'Medio', 'Normal', 'Extra'],
  iceLevels: ['Sin hielo', 'Poco', 'Normal', 'Extra'],
};

export const drinkTypes: { id: DrinkType; label: string }[] = [
  { id: 'lactea', label: 'Bebida láctea' },
  { id: 'italiana', label: 'Bebida italiana' },
  { id: 'icee', label: 'Icee' },
];

export const preparations = CUSTOMIZATION_OPTIONS.preparations.map((option) => option.name) as DrinkPreparation[];
export const pearlOptions = CUSTOMIZATION_OPTIONS.pearls.map((option) => option.name) as PearlType[];
export const milkOptions = CUSTOMIZATION_OPTIONS.milkTypes as MilkType[];
export const sugarLevels = CUSTOMIZATION_OPTIONS.sugarLevels as SugarLevel[];
export const iceLevels = CUSTOMIZATION_OPTIONS.iceLevels as IceLevel[];

export const toppingOptions = TOPPINGS
  .filter((topping) => topping.available && topping.id !== 'shot-espresso')
  .map((topping) => ({ id: topping.id, name: topping.name, price: topping.price }));

export const espressoShotPrice = TOPPINGS.find((topping) => topping.id === 'shot-espresso')?.price ?? 0;
