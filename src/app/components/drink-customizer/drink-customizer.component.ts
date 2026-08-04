import { CurrencyPipe } from '@angular/common';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  drinkTypes,
  espressoShotPrice,
  iceLevels,
  milkOptions,
  pearlOptions,
  preparations,
  sugarLevels,
} from '../../editfiles/customization-options';
import { DrinkCustomization, DrinkTopping, DrinkType, MilkType } from '../../models/drink-customization.model';
import { CategoryId, Product } from '../../models/product.model';
import { CartService } from '../../services/cart.service';
import { CatalogService } from '../../services/catalog.service';
import { PriceService } from '../../services/price.service';
import { StorageService } from '../../services/storage.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-drink-customizer',
  imports: [CurrencyPipe, FormsModule],
  templateUrl: './drink-customizer.component.html',
})
export class DrinkCustomizerComponent {
  private readonly storage = inject(StorageService);
  private readonly cart = inject(CartService);
  private readonly toast = inject(ToastService);
  private readonly price = inject(PriceService);
  private readonly catalog = inject(CatalogService);
  private readonly customizationKey = 'machagos-customization';
  private readonly flavorCategoryByType: Record<DrinkType, Exclude<CategoryId, 'all' | 'toppings-extras'>> = {
    lactea: 'bebidas-lacteas',
    italiana: 'bebidas-italianas',
    icee: 'icee',
  };

  readonly drinkTypes = drinkTypes;
  readonly preparations = preparations;
  readonly pearlOptions = pearlOptions;
  readonly milkOptions = milkOptions;
  readonly sugarLevels = sugarLevels;
  readonly iceLevels = iceLevels;
  readonly espressoShotPrice = espressoShotPrice;
  readonly flavors = this.catalog.getAvailableProducts().filter((product) => product.customizable);
  private readonly defaults = this.createDefaultCustomization(this.flavors[1] ?? this.flavors[0]);
  readonly custom = signal<DrinkCustomization>(this.loadCustomization());
  readonly editingItem = computed(() => this.cart.getItem(this.cart.editingItemId()));
  readonly availableFlavors = computed(() => {
    const category = this.flavorCategoryByType[this.custom().drinkType];
    const filtered = this.flavors.filter((product) => product.categoryId === category);
    return filtered.length > 0 ? filtered : this.flavors;
  });
  readonly selectedProduct = computed(() => this.availableFlavors().find((product) => product.id === this.custom().flavor) ?? this.availableFlavors()[0]);
  readonly toppingOptions = computed(() =>
    this.selectedProduct().baseToppingIds
      .map((toppingId) => this.catalog.getToppingById(toppingId))
      .filter((topping): topping is NonNullable<typeof topping> => Boolean(topping))
      .map((topping) => ({ id: topping.id, name: topping.name, price: topping.price })),
  );
  readonly showAddAnother = signal(false);
  readonly extrasPrice = computed(() => this.price.calculateCustomizationExtras(this.custom()));
  readonly unitPrice = computed(() => this.selectedProduct().price + this.extrasPrice());
  readonly summaryItems = computed(() => {
    const custom = this.custom();
    return [
      '16 onzas',
      custom.preparation,
      custom.pearls,
      this.canChooseMilk() ? custom.milkType : '',
      `Azúcar: ${custom.sugarLevel}`,
      `Hielo: ${custom.iceLevel}`,
      this.extrasPrice() > 0 ? `Extras: ${this.price.formatCurrency(this.extrasPrice())}` : 'Sin extras',
    ].filter(Boolean);
  });

  constructor() {
    effect(() => {
      const item = this.editingItem();
      if (item?.customization) {
        this.custom.set(this.normalizeCustomizationForProduct(this.clone(item.customization), this.catalog.getProductById(item.productId)));
      }
    });
  }

  update<K extends keyof DrinkCustomization>(key: K, value: DrinkCustomization[K]): void {
    this.custom.update((current) => ({ ...current, [key]: value }));

    if (key === 'drinkType') {
      const category = this.flavorCategoryByType[value as DrinkType];
      const selected = this.flavors.find((product) => product.categoryId === category) ?? this.flavors[0];
      this.custom.set(this.createDefaultCustomization(selected, value as DrinkType));
    }

    if (key === 'flavor') {
      const selected = this.flavors.find((product) => product.id === value);
      this.custom.update((current) => this.normalizeCustomizationForProduct({ ...current, flavorName: selected?.name ?? current.flavorName }, selected));
    }

    this.saveDraft();
  }

  canChooseMilk(): boolean {
    return this.selectedProduct().allowsMilkChoice;
  }

  canAddEspresso(): boolean {
    return this.selectedProduct().allowsEspressoShot;
  }

  toppingQuantity(id: string): number {
    return this.custom().toppings.find((topping) => topping.id === id)?.quantity ?? 0;
  }

  setToppingQuantity(option: { id: string; name: string; price: number }, value: number | string): void {
    const quantity = Math.max(0, Math.trunc(Number(value) || 0));
    const toppings = this.custom().toppings.filter((topping) => topping.id !== option.id);

    if (quantity > 0) {
      toppings.push({ id: option.id, name: option.name, price: option.price, quantity });
    }

    this.update('toppings', toppings.sort((a, b) => a.id.localeCompare(b.id)));
  }

  addEspresso(delta: number): void {
    const next = Math.max(0, this.custom().espressoShots + delta);
    this.update('espressoShots', next);
  }

  addCustomDrink(): void {
    const errors = this.validateCustomization();
    if (errors.length > 0) {
      this.toast.show(errors[0]);
      return;
    }

    const product = this.selectedProduct();
    const editingId = this.cart.editingItemId();

    if (editingId) {
      this.cart.updateCustomDrink(editingId, product, this.custom());
    } else {
      this.cart.addCustomDrink(product, this.custom());
    }

    this.custom.set(this.createDefaultCustomization(product));
    this.saveDraft();

    if (editingId) {
      this.cart.open();
      return;
    }

    this.showAddAnother.set(true);
  }

  personalizeAnother(): void {
    this.showAddAnother.set(false);
    this.custom.set(this.createDefaultCustomization(this.selectedProduct()));
    this.saveDraft();
    this.toast.show('Listo, personaliza otra bebida.');
  }

  openCartAfterAdd(): void {
    this.showAddAnother.set(false);
    this.cart.open();
  }

  cancelEdit(): void {
    this.cart.finishEditing();
    this.custom.set(this.loadCustomization());
  }

  private validateCustomization(): string[] {
    const custom = this.custom();
    const errors: string[] = [];

    if (!custom.flavor || !custom.preparation || !custom.pearls || !custom.sugarLevel || !custom.iceLevel) {
      errors.push('Completa la personalización.');
    }

    if (this.canChooseMilk() && !custom.milkType) {
      errors.push('Selecciona el tipo de leche.');
    }

    if (custom.instructions.length > 180) {
      errors.push('Las instrucciones son demasiado largas.');
    }

    return errors;
  }

  private createDefaultCustomization(product: Product = this.flavors[1] ?? this.flavors[0], drinkType = this.drinkTypeByProduct(product)): DrinkCustomization {
    return this.normalizeCustomizationForProduct(
      {
        size: '16 onzas',
        drinkType,
        flavor: product.id,
        flavorName: product.name,
        preparation: product.preparationOptions.includes('EN_LAS_ROCAS') ? 'En las rocas' : 'Frappeada',
        pearls: product.baseToppingIds.includes('perlas-explosivas-extra') ? 'Perlas explosivas' : 'Tapioca',
        milkType: 'Leche deslactosada',
        sugarLevel: 'Normal',
        iceLevel: 'Normal',
        toppings: [],
        espressoShots: 0,
        instructions: '',
      },
      product,
    );
  }

  private loadCustomization(): DrinkCustomization {
    const saved = this.storage.get<Partial<DrinkCustomization>>(this.customizationKey, this.defaults);
    const product = this.catalog.getProductById(saved.flavor ?? '') ?? this.catalog.getProductById(this.defaults.flavor);
    return this.normalizeCustomizationForProduct(
      {
        ...this.defaults,
        ...saved,
        size: '16 onzas',
        milkType: this.normalizeMilkType(saved.milkType),
        toppings: this.normalizeToppings(saved.toppings),
      },
      product,
    );
  }

  private normalizeCustomizationForProduct(customization: DrinkCustomization, product = this.selectedProduct()): DrinkCustomization {
    const allowedToppings = new Set(product.baseToppingIds);
    return {
      ...customization,
      size: '16 onzas',
      drinkType: this.drinkTypeByProduct(product),
      flavor: product.id,
      flavorName: product.name,
      milkType: product.allowsMilkChoice ? customization.milkType : 'Sin leche',
      pearls: product.baseToppingIds.includes('perlas-explosivas-extra') ? 'Perlas explosivas' : customization.pearls,
      toppings: customization.toppings.filter((topping) => allowedToppings.has(topping.id)),
      espressoShots: product.allowsEspressoShot ? Math.max(0, Math.trunc(Number(customization.espressoShots) || 0)) : 0,
    };
  }

  private drinkTypeByProduct(product: Product): DrinkType {
    if (product.categoryId === 'bebidas-italianas') {
      return 'italiana';
    }

    if (product.categoryId === 'icee') {
      return 'icee';
    }

    return 'lactea';
  }

  private normalizeMilkType(value: unknown): MilkType {
    if (value === 'Leche light' || value === 'Sin leche') {
      return value;
    }

    return 'Leche deslactosada';
  }

  private normalizeToppings(value: unknown): DrinkTopping[] {
    return Array.isArray(value)
      ? value
          .filter((topping): topping is DrinkTopping => Boolean(topping?.id && topping?.name && Number.isFinite(topping?.price)))
          .map((topping) => ({ ...topping, quantity: Math.max(1, Math.trunc(Number(topping.quantity) || 1)) }))
      : [];
  }

  private saveDraft(): void {
    this.storage.set(this.customizationKey, this.custom());
  }

  private clone<T>(value: T): T {
    return JSON.parse(JSON.stringify(value)) as T;
  }
}
