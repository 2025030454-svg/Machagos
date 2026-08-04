import { CurrencyPipe } from '@angular/common';
import { Component, Input, signal } from '@angular/core';
import { espressoShotPrice } from '../../editfiles/customization-options';
import { DrinkTopping, MilkType } from '../../models/drink-customization.model';
import { Product } from '../../models/product.model';
import { CartService } from '../../services/cart.service';
import { CatalogService } from '../../services/catalog.service';
import { MenuStateService } from '../../services/menu-state.service';

@Component({
  selector: 'app-product-card',
  imports: [CurrencyPipe],
  templateUrl: './product-card.component.html',
})
export class ProductCardComponent {
  @Input({ required: true }) product!: Product;
  readonly showMilkModal = signal(false);
  readonly selectedMilk = signal<MilkType>('Leche deslactosada');
  readonly espressoShots = signal(0);
  readonly tapiocaExtra = signal(0);
  readonly perlasExtra = signal(0);
  readonly espressoShotPrice = espressoShotPrice;

  constructor(
    readonly menuState: MenuStateService,
    private readonly catalog: CatalogService,
    private readonly cart: CartService,
  ) {}

  addProduct(): void {
    if (!this.product.available) {
      return;
    }

    if (this.needsOptions()) {
      this.resetOptions();
      this.showMilkModal.set(true);
      return;
    }

    this.cart.addProduct(this.product);
  }

  confirmOptions(): void {
    this.cart.addProduct(this.product, {
      milkType: this.needsMilk() ? this.selectedMilk() : undefined,
      toppings: this.selectedToppings(),
      espressoShots: this.espressoShots(),
    });
    this.showMilkModal.set(false);
  }

  closeMilkModal(): void {
    this.showMilkModal.set(false);
  }

  toggleFavorite(): void {
    this.menuState.toggleFavorite(this.product.id);
  }

  categoryName(): string {
    return this.catalog.getCategoryName(this.product.categoryId);
  }

  needsMilk(): boolean {
    return this.product.allowsMilkChoice;
  }

  hasPearls(): boolean {
    return this.hasTapioca() || this.hasExplosivePearls();
  }

  hasTapioca(): boolean {
    return this.product.baseToppingIds.includes('tapioca-extra');
  }

  hasExplosivePearls(): boolean {
    return this.product.baseToppingIds.includes('perlas-explosivas-extra');
  }

  needsOptions(): boolean {
    return this.needsMilk() || this.hasPearls() || this.hasCoffee();
  }

  hasCoffee(): boolean {
    return this.product.allowsEspressoShot;
  }

  addEspresso(delta: number): void {
    this.espressoShots.update((value) => Math.max(0, value + delta));
  }

  addTopping(type: 'tapioca' | 'perlas', delta: number): void {
    const target = type === 'tapioca' ? this.tapiocaExtra : this.perlasExtra;
    target.update((value) => Math.max(0, value + delta));
  }

  extrasTotal(): number {
    return this.selectedToppings().reduce((sum, topping) => sum + topping.quantity * topping.price, 0) + this.espressoShots() * espressoShotPrice;
  }

  toppingName(toppingId: string): string {
    return this.catalog.getToppingById(toppingId)?.name ?? 'Extra';
  }

  toppingPrice(toppingId: string): number {
    return this.catalog.getToppingById(toppingId)?.price ?? 0;
  }

  private selectedToppings(): DrinkTopping[] {
    const tapiocaOption = this.catalog.getToppingById('tapioca-extra');
    const perlasOption = this.catalog.getToppingById('perlas-explosivas-extra');
    const toppings: DrinkTopping[] = [];

    if (this.hasTapioca() && tapiocaOption && this.tapiocaExtra() > 0) {
      toppings.push({ id: tapiocaOption.id, name: tapiocaOption.name, price: tapiocaOption.price, quantity: this.tapiocaExtra() });
    }

    if (this.hasExplosivePearls() && perlasOption && this.perlasExtra() > 0) {
      toppings.push({ id: perlasOption.id, name: perlasOption.name, price: perlasOption.price, quantity: this.perlasExtra() });
    }

    return toppings;
  }

  private resetOptions(): void {
    this.selectedMilk.set('Leche deslactosada');
    this.espressoShots.set(0);
    this.tapiocaExtra.set(0);
    this.perlasExtra.set(0);
  }
}
