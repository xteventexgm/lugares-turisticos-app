import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Place } from '../../core/models/place.model';
import { PlacesService } from '../../core/services/places.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-detail',
  templateUrl: './detail.page.html',
  styleUrls: ['./detail.page.scss'],
  standalone: false
})
export class DetailPage implements OnInit {
  place: Place | null = null;
  isLoading = true;
  newCommentText = '';
  isCommenting = false;

  constructor(
    private route: ActivatedRoute,
    private placesService: PlacesService,
    public authService: AuthService,
    private toastService: ToastService,
    private router: Router
  ) { }

  ngOnInit() {
    // Rely on ionViewWillEnter to refresh data when coming back from edit
  }

  ionViewWillEnter() {
    this.loadPlace();
  }

  loadPlace() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isLoading = true;
      this.placesService.getPlaceById(id).subscribe({
        next: (data) => {
          this.place = data;
          this.isLoading = false;
        },
        error: () => {
          this.isLoading = false;
          this.toastService.presentToast('Error al cargar el lugar', 'danger');
          this.router.navigate(['/home']);
        }
      });
    }
  }

  async addComment() {
    if (!this.authService.token) {
      const alert = await this.toastService.presentAlert('Iniciar Sesión', 'Debes estar logeado para comentar.', [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Ir a Login', handler: () => this.router.navigate(['/auth']) }
      ]);
      return;
    }

    if (!this.newCommentText.trim()) return;

    this.isCommenting = true;
    this.placesService.addComment(this.place!._id!, this.newCommentText).subscribe({
      next: (updatedPlace) => {
        this.place = updatedPlace;
        this.newCommentText = '';
        this.isCommenting = false;
      },
      error: () => {
        this.isCommenting = false;
        this.toastService.presentToast('Error al añadir comentario', 'danger');
      }
    });
  }

  async deletePlace() {
    const alert = await this.toastService.presentAlert(
      '¿Eliminar lugar?',
      'Esta acción no se puede deshacer.',
      [
        { text: 'Cancelar', role: 'cancel' },
        { 
          text: 'Eliminar', 
          cssClass: 'danger-text',
          handler: () => {
            this.confirmDelete();
          } 
        }
      ]
    );
  }

  private async confirmDelete() {
    const loading = await this.toastService.showLoading('Eliminando...');
    this.placesService.deletePlace(this.place!._id!).subscribe({
      next: () => {
        loading.dismiss();
        this.toastService.presentToast('Lugar eliminado', 'success');
        this.router.navigate(['/home']);
      },
      error: () => {
        loading.dismiss();
        this.toastService.presentToast('Error al eliminar', 'danger');
      }
    });
  }

  editPlace() {
    this.router.navigate(['/place-form', this.place!._id]);
  }
}
