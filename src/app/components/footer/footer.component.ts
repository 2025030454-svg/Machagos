import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { businessInfo } from '../../config/business-info';

@Component({
  selector: 'app-footer',
  imports: [RouterLink],
  templateUrl: './footer.component.html',
})
export class FooterComponent {
  readonly business = businessInfo;
}
