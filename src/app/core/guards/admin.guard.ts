import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

@Injectable({
  providedIn: 'root'
})
export class AdminGuard implements CanActivate {

  constructor(private authService: AuthService, private router: Router, private toast: ToastService) {}

  canActivate(): boolean | UrlTree {
    if (this.authService.isAdmin) {
      return true;
    }
    
    this.toast.presentToast('Acceso denegado: Solo administradores', 'danger');
    return this.router.createUrlTree(['/']);
  }
}
