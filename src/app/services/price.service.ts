import { Injectable } from '@angular/core';
import { CartItem } from '../models/cart-item.model';
import { DrinkCustomization, DrinkTopping } from '../models/drink-customization.model';
import { TOPPINGS } from '../editfiles/toppings';

@Injectable({ providedIn: 'root' })
export class PriceService {
  calculateCustomizationExtras(customization: DrinkCustomization): number {
    const toppingsTotal = this.calculateToppingsExtras(customization.toppings);

    return toppingsTotal + this.validExtraQuantity(customization.espressoShots) * this.toppingPrice('shot-espresso');
  }

  calculateToppingsExtras(toppings: DrinkTopping[] = []): number {
    return toppings.reduce((sum, topping) => sum + this.validExtraQuantity(topping.quantity) * this.toppingPrice(topping.id, topping.price), 0);
  }

  calculateNormalExtras(toppings: DrinkTopping[] = [], espressoShots = 0): number {
    return this.calculateToppingsExtras(toppings) + this.validExtraQuantity(espressoShots) * this.toppingPrice('shot-espresso');
  }

  buildTotals(basePrice: number, quantity: number, extrasPrice = 0): Pick<CartItem, 'basePrice' | 'extrasPrice' | 'unitPrice' | 'subtotal' | 'quantity'> {
    const safeQuantity = this.validQuantity(quantity);
    const safeBasePrice = this.validMoney(basePrice);
    const safeExtrasPrice = this.validMoney(extrasPrice);
    const unitPrice = safeBasePrice + safeExtrasPrice;

    return {
      basePrice: safeBasePrice,
      extrasPrice: safeExtrasPrice,
      unitPrice,
      subtotal: unitPrice * safeQuantity,
      quantity: safeQuantity,
    };
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
      minimumFractionDigits: 2,
    }).format(this.validMoney(value));
  }

  validQuantity(value: number): number {
    const quantity = Math.trunc(Number(value));
    return Number.isFinite(quantity) && quantity > 0 ? quantity : 1;
  }

  validExtraQuantity(value: number): number {
    const quantity = Math.trunc(Number(value));
    return Number.isFinite(quantity) && quantity > 0 ? quantity : 0;
  }

  private validMoney(value: number): number {
    const money = Number(value);
    return Number.isFinite(money) && money > 0 ? money : 0;
  }

  private toppingPrice(toppingId: string, fallback = 0): number {
    return TOPPINGS.find((topping) => topping.id === toppingId && topping.available)?.price ?? fallback;
  }
}
