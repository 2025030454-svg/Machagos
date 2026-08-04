import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly message = signal('');
  private timer: number | undefined;

  show(message: string): void {
    this.message.set(message);
    window.clearTimeout(this.timer);
    this.timer = window.setTimeout(() => this.message.set(''), 2600);
  }
}
