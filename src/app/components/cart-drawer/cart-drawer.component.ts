import { CurrencyPipe } from '@angular/common';
import { Component, computed, HostListener, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { businessInfo } from '../../config/business-info';
import { CartItem } from '../../models/cart-item.model';
import { CartService } from '../../services/cart.service';
import { ToastService } from '../../services/toast.service';
import { WhatsappService } from '../../services/whatsapp.service';

@Component({
  selector: 'app-cart-drawer',
  imports: [CurrencyPipe, FormsModule],
  templateUrl: './cart-drawer.component.html',
})
export class CartDrawerComponent {
  private readonly whatsapp = inject(WhatsappService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  readonly business = businessInfo;
  readonly showPreview = signal(false);
  readonly showAfterWhatsapp = signal(false);
  readonly clearPrompt = signal<'vaciar' | 'cancelar' | null>(null);
  readonly validationErrors = signal<string[]>([]);
  readonly messagePreview = computed(() => this.whatsapp.buildMessage(this.cart.items()));

  constructor(readonly cart: CartService) {}

  @HostListener('document:keydown.escape')
  closeOnEscape(): void {
    if (this.showAfterWhatsapp()) {
      this.showAfterWhatsapp.set(false);
      return;
    }

    if (this.showPreview()) {
      this.showPreview.set(false);
      return;
    }

    if (this.clearPrompt()) {
      this.clearPrompt.set(null);
      return;
    }

    this.cart.close();
  }

  openPreview(): void {
    const errors = this.cart.validateCustomer();
    this.validationErrors.set(errors);

    if (errors.length > 0) {
      this.toast.show(errors[0]);
      return;
    }

    this.showPreview.set(true);
  }

  openWhatsapp(): void {
    const errors = this.cart.validateCustomer();
    this.validationErrors.set(errors);

    if (errors.length > 0) {
      this.toast.show(errors[0]);
      this.showPreview.set(false);
      return;
    }

    this.whatsapp.open(this.messagePreview());
    this.showPreview.set(false);
    this.showAfterWhatsapp.set(true);
    this.toast.show('WhatsApp se abrió con tu pedido listo.');
  }

  markAsSent(): void {
    this.showAfterWhatsapp.set(false);
    this.cart.clearWithoutConfirm();
    this.cart.close();
    this.toast.show('Gracias por ordenar en Machagos.');
    void this.router.navigateByUrl('/menu');
  }

  reviewAgain(): void {
    this.showAfterWhatsapp.set(false);
    this.cart.open();
  }

  editCustomization(item: CartItem): void {
    this.cart.startEditing(item.cartItemId);
    void this.router.navigateByUrl('/personaliza');
  }

  requestClear(action: 'vaciar' | 'cancelar'): void {
    if (this.cart.items().length === 0) {
      this.toast.show('El carrito está vacío.');
      return;
    }

    this.clearPrompt.set(action);
  }

  confirmClear(): void {
    this.cart.clear();
    this.clearPrompt.set(null);
  }
}
