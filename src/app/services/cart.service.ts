import { computed, inject, Injectable, signal } from '@angular/core';
import { CartItem, CustomerInfo } from '../models/cart-item.model';
import { DrinkCustomization, DrinkTopping, MilkType } from '../models/drink-customization.model';
import { Product } from '../models/product.model';
import { CatalogService } from './catalog.service';
import { PriceService } from './price.service';
import { StorageService } from './storage.service';
import { ToastService } from './toast.service';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly storage = inject(StorageService);
  private readonly toast = inject(ToastService);
  private readonly price = inject(PriceService);
  private readonly catalog = inject(CatalogService);
  private readonly storageKey = 'machagos_cart';
  private readonly customerKey = 'machagos_customer';

  readonly isOpen = signal(false);
  readonly editingItemId = signal<string | null>(null);
  readonly items = signal<CartItem[]>(this.loadItems());
  readonly customer = signal<CustomerInfo>(this.loadCustomer());
  readonly count = computed(() => this.items().reduce((total, item) => total + item.quantity, 0));
  readonly extrasTotal = computed(() => this.items().reduce((sum, item) => sum + item.extrasPrice * item.quantity, 0));
  readonly productsSubtotal = computed(() =>
    this.items().reduce((sum, item) => sum + item.basePrice * item.quantity, 0),
  );
  readonly total = computed(() => this.items().reduce((sum, item) => sum + item.subtotal, 0));

  addProduct(product: Product, options: { milkType?: MilkType; toppings?: DrinkTopping[]; espressoShots?: number } = {}): void {
    const currentProduct = this.catalog.getProductById(product.id);
    if (!currentProduct || !currentProduct.available) {
      this.toast.show('Producto no disponible.');
      return;
    }

    const normalizedOptions = this.normalizeNormalOptions(options);

    if (currentProduct.allowsMilkChoice && !normalizedOptions.milkType) {
      this.toast.show('Selecciona el tipo de leche.');
      return;
    }

    const items = [...this.items()];
    const signature = this.normalSignature(currentProduct.id, normalizedOptions);
    const existing = items.find((item) => item.type === 'NORMAL' && this.normalSignature(item.productId, item) === signature);
    const extrasPrice = this.price.calculateNormalExtras(normalizedOptions.toppings, normalizedOptions.espressoShots);

    if (existing) {
      this.applyQuantity(existing, existing.quantity + 1);
    } else {
      items.push({
        cartItemId: this.createId(),
        productId: currentProduct.id,
        name: currentProduct.name,
        type: 'NORMAL',
        image: currentProduct.image,
        milkType: normalizedOptions.milkType,
        toppings: normalizedOptions.toppings,
        espressoShots: normalizedOptions.espressoShots,
        ...this.price.buildTotals(currentProduct.price, 1, extrasPrice),
      });
    }

    this.commit(items);
    this.toast.show('Producto agregado al pedido.');
  }

  addCustomDrink(product: Product, customization: DrinkCustomization): void {
    const currentProduct = this.catalog.getProductById(product.id);
    if (!currentProduct || !currentProduct.available || !currentProduct.customizable) {
      this.toast.show('Producto no disponible para personalizar.');
      return;
    }

    const normalized = this.normalizeCustomization(customization);
    const extrasPrice = this.price.calculateCustomizationExtras(normalized);
    const signature = this.customSignature(currentProduct.id, normalized);
    const items = [...this.items()];
    const existing = items.find(
      (item) => item.type === 'PERSONALIZADO' && item.productId === currentProduct.id && this.customSignature(item.productId, item.customization) === signature,
    );

    if (existing) {
      this.applyQuantity(existing, existing.quantity + 1);
    } else {
      items.push({
        cartItemId: this.createId(),
        productId: currentProduct.id,
        name: `${currentProduct.name} personalizado`,
        type: 'PERSONALIZADO',
        image: currentProduct.image,
        customization: normalized,
        ...this.price.buildTotals(currentProduct.price, 1, extrasPrice),
      });
    }

    this.commit(items);
    this.toast.show('Bebida personalizada agregada.');
  }

  updateCustomDrink(cartItemId: string, product: Product, customization: DrinkCustomization): void {
    const currentProduct = this.catalog.getProductById(product.id);
    if (!currentProduct || !currentProduct.available || !currentProduct.customizable) {
      this.toast.show('Producto no disponible para personalizar.');
      return;
    }

    const normalized = this.normalizeCustomization(customization);
    const extrasPrice = this.price.calculateCustomizationExtras(normalized);
    const updatedSignature = this.customSignature(currentProduct.id, normalized);
    const current = this.items().find((item) => item.cartItemId === cartItemId);

    if (!current) {
      return;
    }

    const duplicate = this.items().find(
      (item) =>
        item.cartItemId !== cartItemId &&
        item.type === 'PERSONALIZADO' &&
        item.productId === currentProduct.id &&
        this.customSignature(item.productId, item.customization) === updatedSignature,
    );

    if (duplicate) {
      const items = this.items()
        .filter((item) => item.cartItemId !== cartItemId)
        .map((item) => (item.cartItemId === duplicate.cartItemId ? this.withQuantity(item, item.quantity + current.quantity) : item));
      this.editingItemId.set(null);
      this.commit(items);
      this.toast.show('Personalización actualizada.');
      return;
    }

    const items = this.items().map((item) =>
      item.cartItemId === cartItemId
        ? {
        ...item,
        productId: currentProduct.id,
        name: `${currentProduct.name} personalizado`,
        image: currentProduct.image,
        customization: normalized,
        ...this.price.buildTotals(currentProduct.price, item.quantity, extrasPrice),
      }
        : item,
    );

    this.editingItemId.set(null);
    this.commit(items);
    this.toast.show('Personalización actualizada.');
  }

  duplicate(cartItemId: string): void {
    const source = this.items().find((item) => item.cartItemId === cartItemId);
    if (!source) {
      return;
    }

    this.commit([...this.items(), { ...source, cartItemId: this.createId(), customization: source.customization ? this.clone(source.customization) : undefined }]);
    this.toast.show('Bebida personalizada duplicada.');
  }

  startEditing(cartItemId: string): void {
    this.editingItemId.set(cartItemId);
    this.close();
  }

  finishEditing(): void {
    this.editingItemId.set(null);
  }

  increase(cartItemId: string): void {
    this.changeQuantity(cartItemId, 1);
  }

  decrease(cartItemId: string): void {
    this.changeQuantity(cartItemId, -1);
  }

  setQuantity(cartItemId: string, value: number | string): void {
    const quantity = this.parseQuantity(value);
    this.commit(this.items().map((item) => (item.cartItemId === cartItemId ? this.withQuantity(item, quantity) : item)));
  }

  remove(cartItemId: string): void {
    this.commit(this.items().filter((item) => item.cartItemId !== cartItemId));
    this.toast.show('Producto eliminado.');
  }

  clear(): void {
    if (this.items().length === 0) {
      this.toast.show('El carrito está vacío.');
      return;
    }

    this.clearWithoutConfirm();
    this.toast.show('Carrito vaciado.');
  }

  clearWithoutConfirm(): void {
    this.commit([]);
    this.storage.remove(this.customerKey);
    this.customer.set(this.defaultCustomer());
  }

  cancelOrder(): void {
    this.clear();
  }

  updateCustomer<K extends keyof CustomerInfo>(key: K, value: CustomerInfo[K]): void {
    const updated = { ...this.customer(), [key]: value };
    this.customer.set(updated);
    this.storage.set(this.customerKey, updated);
  }

  validateCustomer(): string[] {
    const errors: string[] = [];

    if (this.items().length === 0) {
      errors.push('El carrito está vacío.');
    }

    return errors;
  }

  getItem(cartItemId: string | null): CartItem | undefined {
    return cartItemId ? this.items().find((item) => item.cartItemId === cartItemId) : undefined;
  }

  open(): void {
    this.isOpen.set(true);
  }

  close(): void {
    this.isOpen.set(false);
  }

  private changeQuantity(cartItemId: string, delta: number): void {
    this.commit(
      this.items().map((item) =>
        item.cartItemId === cartItemId ? this.withQuantity(item, Math.max(1, item.quantity + delta)) : item,
      ),
    );
  }

  private applyQuantity(item: CartItem, quantity: number): void {
    Object.assign(item, this.withQuantity(item, quantity));
  }

  private withQuantity(item: CartItem, quantity: number): CartItem {
    return {
      ...item,
      ...this.price.buildTotals(item.basePrice, this.parseQuantity(quantity), item.extrasPrice),
    };
  }

  private parseQuantity(value: number | string): number {
    const quantity = Math.trunc(Number(value));
    return Number.isFinite(quantity) && quantity > 0 ? quantity : 1;
  }

  private commit(items: CartItem[]): void {
    const normalized = items.map((item) => this.syncCatalogItem(item)).filter((item): item is CartItem => Boolean(item));
    this.items.set(normalized);
    this.storage.set(this.storageKey, normalized);
  }

  private loadItems(): CartItem[] {
    const raw = this.storage.get<unknown>(this.storageKey, []);
    if (!Array.isArray(raw)) {
      this.storage.remove(this.storageKey);
      this.toast.show('No fue posible recuperar el carrito.');
      return [];
    }

    const structurallyValid = raw.filter((item): item is CartItem => this.isValidItem(item));
    const items = structurallyValid.map((item) => this.syncCatalogItem(item)).filter((item): item is CartItem => Boolean(item));

    if (items.length !== raw.length) {
      this.storage.set(this.storageKey, items);
      this.toast.show('No fue posible recuperar todo el carrito.');
    }

    return items;
  }

  private loadCustomer(): CustomerInfo {
    const raw = this.storage.get<CustomerInfo>(this.customerKey, this.defaultCustomer());
    return {
      ...this.defaultCustomer(),
      ...(raw && typeof raw === 'object' ? raw : {}),
    };
  }

  private defaultCustomer(): CustomerInfo {
    return {
      name: '',
      phone: '',
      deliveryType: 'Recoger en el establecimiento',
      approximateTime: '',
      notes: '',
    };
  }

  private isValidItem(item: unknown): item is CartItem {
    if (!item || typeof item !== 'object') {
      return false;
    }

    const candidate = item as CartItem;
    return Boolean(
      candidate.cartItemId &&
      candidate.productId &&
      candidate.name &&
      (candidate.type === 'NORMAL' || candidate.type === 'PERSONALIZADO') &&
      Number.isFinite(candidate.basePrice) &&
      Number.isFinite(candidate.quantity),
    );
  }

  private normalizeCustomization(customization: DrinkCustomization): DrinkCustomization {
    return {
      ...customization,
      size: '16 onzas',
      milkType: customization.milkType ?? 'Leche deslactosada',
      instructions: customization.instructions.trim().slice(0, 180),
      toppings: this.normalizeToppings(customization.toppings),
      espressoShots: Math.max(0, Math.trunc(Number(customization.espressoShots) || 0)),
    };
  }

  private normalizeNormalOptions(options: { milkType?: MilkType; toppings?: DrinkTopping[]; espressoShots?: number }): {
    milkType?: MilkType;
    toppings: DrinkTopping[];
    espressoShots: number;
  } {
    return {
      milkType: options.milkType,
      toppings: this.normalizeToppings(options.toppings),
      espressoShots: this.price.validExtraQuantity(options.espressoShots ?? 0),
    };
  }

  private normalizeToppings(toppings: DrinkTopping[] = []): DrinkTopping[] {
    return toppings
      .filter((topping) => topping.quantity > 0)
      .map((topping) => {
        const currentTopping = this.catalog.getToppingById(topping.id);
        return {
          id: topping.id,
          name: currentTopping?.name ?? topping.name,
          price: currentTopping?.price ?? topping.price,
          quantity: this.price.validExtraQuantity(topping.quantity),
        };
      })
      .sort((a, b) => a.id.localeCompare(b.id));
  }

  private syncCatalogItem(item: CartItem): CartItem | undefined {
    const product = this.catalog.getProductById(item.productId);
    if (!product) {
      return undefined;
    }

    const toppings = this.normalizeToppings(item.type === 'PERSONALIZADO' ? item.customization?.toppings : item.toppings);
    const espressoShots = item.type === 'PERSONALIZADO' ? item.customization?.espressoShots ?? 0 : item.espressoShots ?? 0;
    const extrasPrice = this.price.calculateNormalExtras(toppings, espressoShots);

    if (item.type === 'PERSONALIZADO' && item.customization) {
      return this.withQuantity(
        {
          ...item,
          productId: product.id,
          name: `${product.name} personalizado`,
          image: product.image,
          customization: {
            ...item.customization,
            flavor: product.id,
            flavorName: product.name,
            toppings,
            espressoShots,
          },
          basePrice: product.price,
          extrasPrice,
        },
        item.quantity,
      );
    }

    return this.withQuantity(
      {
        ...item,
        productId: product.id,
        name: product.name,
        image: product.image,
        toppings,
        espressoShots,
        basePrice: product.price,
        extrasPrice,
      },
      item.quantity,
    );
  }

  private customSignature(productId: string, customization?: DrinkCustomization): string {
    return JSON.stringify({ productId, customization: customization ?? null });
  }

  private normalSignature(
    productId: string,
    options: { milkType?: MilkType; toppings?: DrinkTopping[]; espressoShots?: number },
  ): string {
    return JSON.stringify({
      productId,
      milkType: options.milkType ?? null,
      toppings: this.normalizeToppings(options.toppings),
      espressoShots: this.price.validExtraQuantity(options.espressoShots ?? 0),
    });
  }

  private createId(): string {
    return `item-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  }

  private clone<T>(value: T): T {
    return JSON.parse(JSON.stringify(value)) as T;
  }
}
