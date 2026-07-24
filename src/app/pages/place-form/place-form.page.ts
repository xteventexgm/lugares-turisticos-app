import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Place } from '../../core/models/place.model';
import { PlacesService } from '../../core/services/places.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-place-form',
  templateUrl: './place-form.page.html',
  styleUrls: ['./place-form.page.scss'],
  standalone: false
})
export class PlaceFormPage implements OnInit {
  placeForm: FormGroup;
  isEdit = false;
  placeId: string | null = null;
  isLoading = false;
  comments: any[] = [];
  imagePreview: string = '';

  constructor(
    private fb: FormBuilder,
    private placesService: PlacesService,
    private route: ActivatedRoute,
    private router: Router,
    private toastService: ToastService
  ) {
    this.placeForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      country: [''],
      region: [''],
      city: [''],
      address: [''],
      mapUrl: [''],
      category: ['General'],
      rating: [0, [Validators.min(0), Validators.max(5)]],
      imageUrl: ['', [Validators.required, Validators.pattern(/https?:\/\/.+/)]]
    });
  }

  ngOnInit() {
    this.placeId = this.route.snapshot.paramMap.get('id');
    if (this.placeId) {
      this.isEdit = true;
      this.loadPlaceData();
    }
    
    // update preview on url change
    this.placeForm.get('imageUrl')?.valueChanges.subscribe(val => {
      this.imagePreview = val;
    });
  }

  loadPlaceData() {
    this.isLoading = true;
    this.placesService.getPlaceById(this.placeId!).subscribe({
      next: (place) => {
        this.placeForm.patchValue({
          name: place.name,
          description: place.description || '',
          country: place.country || '',
          region: place.region || '',
          city: place.city || '',
          address: place.address || '',
          mapUrl: place.mapUrl || '',
          category: place.category || 'General',
          rating: place.rating || 0,
          imageUrl: place.imageUrl
        });
        this.comments = place.comments || [];
        this.isLoading = false;
      },
      error: () => {
        this.toastService.presentToast('Error al cargar datos del lugar', 'danger');
        this.router.navigate(['/home']);
      }
    });
  }

  async deleteComment(commentId: string) {
    const alert = await this.toastService.presentAlert(
      '¿Eliminar comentario?',
      'Se borrará permanentemente.',
      [
        { text: 'Cancelar', role: 'cancel' },
        { 
          text: 'Eliminar', 
          cssClass: 'danger-text',
          handler: () => {
            this.placesService.deleteComment(this.placeId!, commentId).subscribe({
              next: (updatedPlace) => {
                this.comments = updatedPlace.comments || [];
                this.toastService.presentToast('Comentario eliminado', 'success');
              }
            });
          } 
        }
      ]
    );
  }

  async onSubmit() {
    if (this.placeForm.invalid) {
      this.placeForm.markAllAsTouched();
      return;
    }

    const loading = await this.toastService.showLoading('Guardando...');
    const placeData = this.placeForm.value;

    const request = this.isEdit
      ? this.placesService.updatePlace(this.placeId!, placeData)
      : this.placesService.createPlace(placeData);

    request.subscribe({
      next: () => {
        loading.dismiss();
        this.toastService.presentToast('Guardado con éxito', 'success');
        this.router.navigate(['/home']);
      },
      error: () => {
        loading.dismiss();
        this.toastService.presentToast('Error al guardar', 'danger');
      }
    });
  }
}
