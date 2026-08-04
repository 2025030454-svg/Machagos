import { Component } from '@angular/core';
import { AboutComponent } from '../../components/about/about.component';
import { InstagramGalleryComponent } from '../../components/instagram-gallery/instagram-gallery.component';

@Component({
  selector: 'app-about-page',
  imports: [AboutComponent, InstagramGalleryComponent],
  templateUrl: './about-page.component.html',
})
export class AboutPageComponent {}
