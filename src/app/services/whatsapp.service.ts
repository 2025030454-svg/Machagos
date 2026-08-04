import { Injectable, inject } from '@angular/core';
import { BUSINESS_CONFIG } from '../config/business-info';
import { CartItem } from '../models/cart-item.model';
import { PriceService } from './price.service';

@Injectable({ providedIn: 'root' })
export class WhatsappService {
  private readonly price = inject(PriceService);

  createFolio(date = new Date()): string {
    const part = (value: number) => value.toString().padStart(2, '0');
    return `MCH-${date.getFullYear()}${part(date.getMonth() + 1)}${part(date.getDate())}-${part(date.getHours())}${part(date.getMinutes())}${part(date.getSeconds())}`;
  }

  buildMessage(items: CartItem[]): string {
    const lines: string[] = [
      '*PRODUCTOS*',
      '',
    ];

    items.forEach((item, index) => {
      lines.push(`${index + 1}. ${item.quantity} x ${item.name}`);

      if (item.milkType) {
        lines.push(`Leche: ${item.milkType}`);
      }

      const normalExtras = [
        ...(item.toppings ?? []).map((topping) => `- ${topping.quantity} x ${topping.name}: ${this.price.formatCurrency(topping.price * topping.quantity)}`),
        ...(item.espressoShots && item.espressoShots > 0
          ? [`- ${item.espressoShots} x Shot de espresso extra: ${this.price.formatCurrency(this.price.calculateNormalExtras([], item.espressoShots))}`]
          : []),
      ];

      if (item.type === 'NORMAL' && normalExtras.length > 0) {
        lines.push('', 'Extras:', ...normalExtras);
      }

      if (item.type === 'PERSONALIZADO' && item.customization) {
        const custom = item.customization;
        lines.push(
          'Tamaño: 16 onzas',
          `Sabor: ${custom.flavorName}`,
          `Preparación: ${custom.preparation}`,
          `Perlas: ${custom.pearls}`,
          `Leche: ${custom.milkType}`,
          `Azúcar: ${custom.sugarLevel}`,
          `Hielo: ${custom.iceLevel}`,
        );

        const extras = [
          ...custom.toppings.map((topping) => `- ${topping.quantity} x ${topping.name}: ${this.price.formatCurrency(topping.price * topping.quantity)}`),
          ...(custom.espressoShots > 0
            ? [`- ${custom.espressoShots} x Shot de espresso: ${this.price.formatCurrency(this.price.calculateNormalExtras([], custom.espressoShots))}`]
            : []),
        ];

        if (extras.length > 0) {
          lines.push('', 'Extras:', ...extras);
        }

        if (custom.instructions.trim()) {
          lines.push('', 'Instrucciones:', custom.instructions.trim());
        }
      }

      lines.push(
        `Precio unitario: ${this.price.formatCurrency(item.unitPrice)}`,
        `Subtotal: ${this.price.formatCurrency(item.subtotal)}`,
        '',
      );
    });

    const totalProducts = items.reduce((sum, item) => sum + item.basePrice * item.quantity, 0);
    const totalExtras = items.reduce((sum, item) => sum + item.extrasPrice * item.quantity, 0);
    const total = items.reduce((sum, item) => sum + item.subtotal, 0);

    lines.push(
      '*RESUMEN*',
      '',
      `Total de bebidas: ${items.reduce((sum, item) => sum + item.quantity, 0)}`,
      `Subtotal de productos: ${this.price.formatCurrency(totalProducts)}`,
      `Extras: ${this.price.formatCurrency(totalExtras)}`,
      `*TOTAL: ${this.price.formatCurrency(total)} ${BUSINESS_CONFIG.currency}*`,
    );

    lines.push('', `Gracias por ordenar en ${BUSINESS_CONFIG.name}`);
    return lines.join('\n');
  }

  buildUrl(message: string): string {
    return `https://wa.me/${BUSINESS_CONFIG.whatsappPhone}?text=${encodeURIComponent(message)}`;
  }

  open(message: string): void {
    window.open(this.buildUrl(message), '_blank', 'noopener,noreferrer');
  }
}
