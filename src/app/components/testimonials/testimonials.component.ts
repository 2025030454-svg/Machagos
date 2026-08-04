import { Component, computed, signal } from '@angular/core';
import { testimonials } from '../../editfiles/testimonials';

@Component({
  selector: 'app-testimonials',
  templateUrl: './testimonials.component.html',
})
export class TestimonialsComponent {
  readonly testimonials = testimonials;
  readonly index = signal(0);
  readonly testimonial = computed(() => this.testimonials[this.index()]);
  readonly stars = computed(() => Array.from({ length: this.testimonial().rating }));

  shift(step: number): void {
    const length = this.testimonials.length;
    this.index.update((index) => (index + step + length) % length);
  }
}
