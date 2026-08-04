import { Component } from '@angular/core';
import { DrinkCustomizerComponent } from '../../components/drink-customizer/drink-customizer.component';

@Component({
  selector: 'app-customize-page',
  imports: [DrinkCustomizerComponent],
  templateUrl: './customize-page.component.html',
})
export class CustomizePageComponent {}
