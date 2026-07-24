import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {

  constructor(private authService: AuthService, private router: Router, private toast: ToastService) {}

  canActivate(): boolean | UrlTree {
    if (this.authService.token) {
      return true;
    }
    
    this.toast.presentToast('Debes iniciar sesión primero', 'warning');
    return this.router.createUrlTree(['/auth']);
  }
}
