import { Component } from '@angular/core';
import { galleryPosts } from '../../editfiles/gallery';
import { businessInfo } from '../../config/business-info';

@Component({
  selector: 'app-instagram-gallery',
  templateUrl: './instagram-gallery.component.html',
})
export class InstagramGalleryComponent {
  readonly posts = galleryPosts;
  readonly business = businessInfo;
}
