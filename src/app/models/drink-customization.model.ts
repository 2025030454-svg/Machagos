export type DrinkSize = '16 onzas';
export type DrinkType = 'lactea' | 'italiana' | 'icee';
export type DrinkPreparation = 'En las rocas' | 'Frappeada' | 'Sin hielo';
export type PearlType = 'Tapioca' | 'Perlas explosivas' | 'Sin perlas';
export type SugarLevel = 'Sin azúcar' | 'Bajo' | 'Medio' | 'Normal' | 'Extra';
export type IceLevel = 'Sin hielo' | 'Poco' | 'Normal' | 'Extra';
export type MilkType = 'Leche deslactosada' | 'Leche light' | 'Sin leche';

export interface DrinkTopping {
  id: string;
  name: string;
  quantity: number;
  price: number;
}

export interface DrinkCustomization {
  size: DrinkSize;
  drinkType: DrinkType;
  flavor: string;
  flavorName: string;
  preparation: DrinkPreparation;
  pearls: PearlType;
  milkType: MilkType;
  sugarLevel: SugarLevel;
  iceLevel: IceLevel;
  toppings: DrinkTopping[];
  espressoShots: number;
  instructions: string;
}
