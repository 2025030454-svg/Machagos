import { Component } from '@angular/core';
import { businessInfo } from '../../config/business-info';

@Component({
  selector: 'app-contact',
  templateUrl: './contact.component.html',
})
export class ContactComponent {
  readonly business = businessInfo;
}
