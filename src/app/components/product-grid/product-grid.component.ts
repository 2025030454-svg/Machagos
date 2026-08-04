import { Component, Input } from '@angular/core';
import { Product } from '../../models/product.model';
import { ProductCardComponent } from '../product-card/product-card.component';

@Component({
  selector: 'app-product-grid',
  imports: [ProductCardComponent],
  templateUrl: './product-grid.component.html',
})
export class ProductGridComponent {
  @Input({ required: true }) products: Product[] = [];
  @Input() sectionId = '';
  @Input() sectionClass = '';
  @Input() eyebrow = '';
  @Input() title = '';
  @Input() description = '';
  @Input() showHeading = true;
}
