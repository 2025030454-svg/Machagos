export type ToppingId = 'tapioca-extra' | 'perlas-explosivas-extra' | 'shot-espresso';

export interface Topping {
  id: ToppingId;
  name: string;
  price: number;
  available: boolean;
  allowQuantity: boolean;
  maxQuantity: number;
}
