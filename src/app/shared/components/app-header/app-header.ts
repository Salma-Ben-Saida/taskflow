import { Component, inject } from '@angular/core';
import { FavoritesService } from '../../../core/services/favorites.service';

@Component({
  selector: 'app-header',
  templateUrl: './app-header.html',
})
export class AppHeader {
  protected readonly favorites = inject(FavoritesService);
}
