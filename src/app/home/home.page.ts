import { Component, OnInit } from '@angular/core';
import { Place } from '../core/models/place.model';
import { PlacesService } from '../core/services/places.service';
import { AuthService } from '../core/services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false
})
export class HomePage implements OnInit {
  places: Place[] = [];
  filteredPlaces: Place[] = [];
  isLoading = true;
  searchTerm = '';

  constructor(
    private placesService: PlacesService,
    public authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    // We will rely on ionViewWillEnter for fetching data
  }

  ionViewWillEnter() {
    this.loadPlaces();
  }

  loadPlaces(event?: any) {
    this.isLoading = true;
    this.placesService.getPlaces().subscribe({
      next: (data) => {
        this.places = data;
        this.filterPlaces();
        this.isLoading = false;
        if (event) {
          event.target.complete();
        }
      },
      error: () => {
        this.isLoading = false;
        if (event) {
          event.target.complete();
        }
      }
    });
  }

  filterPlaces() {
    if (!this.searchTerm) {
      this.filteredPlaces = [...this.places];
      return;
    }
    const term = this.searchTerm.toLowerCase();
    this.filteredPlaces = this.places.filter(p => p.name.toLowerCase().includes(term));
  }

  onSearchChange(event: any) {
    this.searchTerm = event.detail.value;
    this.filterPlaces();
  }

  goToDetail(id: string) {
    this.router.navigate(['/detail', id]);
  }

  async logout() {
    await this.authService.logout();
    this.router.navigate(['/auth']);
  }
}
