import { DrinkCustomization, DrinkTopping, MilkType } from './drink-customization.model';

export type CartItemType = 'NORMAL' | 'PERSONALIZADO';
export type DeliveryType = 'Recoger en el establecimiento' | 'Consultar entrega mediante WhatsApp';

export interface CartItem {
  cartItemId: string;
  productId: string;
  name: string;
  type: CartItemType;
  quantity: number;
  basePrice: number;
  extrasPrice: number;
  unitPrice: number;
  subtotal: number;
  image: string;
  milkType?: MilkType;
  toppings?: DrinkTopping[];
  espressoShots?: number;
  customization?: DrinkCustomization;
}

export interface CustomerInfo {
  name: string;
  phone: string;
  deliveryType: DeliveryType;
  approximateTime: string;
  notes: string;
}
