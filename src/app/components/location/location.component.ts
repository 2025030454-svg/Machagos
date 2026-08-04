import { Component } from '@angular/core';
import { businessInfo } from '../../config/business-info';

@Component({
  selector: 'app-location',
  templateUrl: './location.component.html',
})
export class LocationComponent {
  readonly business = businessInfo;
}
