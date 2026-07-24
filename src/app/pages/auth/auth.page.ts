import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-auth',
  templateUrl: './auth.page.html',
  styleUrls: ['./auth.page.scss'],
  standalone: false
})
export class AuthPage implements OnInit {
  authForm: FormGroup;
  isLogin = true;
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private toastService: ToastService,
    private router: Router
  ) {
    this.authForm = this.fb.group({
      username: ['', [Validators.required, Validators.minLength(3)]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  ngOnInit() {
    if (this.authService.token) {
      this.router.navigate(['/home']);
    }
  }

  toggleMode() {
    this.isLogin = !this.isLogin;
    this.authForm.reset();
  }

  async onSubmit() {
    if (this.authForm.invalid) {
      this.authForm.markAllAsTouched();
      this.toastService.presentToast('Por favor, completa los campos correctamente', 'warning');
      return;
    }

    this.isLoading = true;
    const loading = await this.toastService.showLoading(this.isLogin ? 'Iniciando sesión...' : 'Registrando...');

    const credentials = this.authForm.value;
    const request = this.isLogin 
      ? this.authService.login(credentials)
      : this.authService.register(credentials);

    request.subscribe({
      next: () => {
        loading.dismiss();
        this.isLoading = false;
        this.toastService.presentToast(this.isLogin ? 'Bienvenido de vuelta' : 'Cuenta creada con éxito', 'success');
        this.router.navigate(['/home']);
      },
      error: (err) => {
        loading.dismiss();
        this.isLoading = false;
        const msg = err.error?.message || 'Ocurrió un error. Verifica tus datos e intenta nuevamente.';
        this.toastService.presentToast(msg, 'danger');
        
        // Shake animation for error
        const formEl = document.querySelector('.auth-container');
        if (formEl) {
          formEl.classList.add('shake');
          setTimeout(() => formEl.classList.remove('shake'), 500);
        }
      }
    });
  }
}
