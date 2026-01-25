import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, FormsModule , ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';
import { catchError, finalize } from 'rxjs/operators';
import { of } from 'rxjs';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule],
  templateUrl: './login.component.html'
})
export class LoginComponent {
  authService = inject(AuthService);
  router = inject(Router);

  loginForm = new FormGroup({
    email: new FormControl<string>('', [Validators.required, Validators.email]),
    password: new FormControl<string>('', [Validators.required]),
  });

  get email() {
    return this.loginForm.get('email');
  }

  get password() {
    return this.loginForm.get('password');
  }

  loading = signal(false);
  error = signal('');

  login() {
    this.loading.set(true);
    this.error.set('');

    if (this.loginForm.invalid) {
      this.error.set('Veuillez remplir tous les champs');
      this.loading.set(false);
      return;
    }

    this.authService.login({ email: this.email?.value ?? '', password: this.password?.value ?? '' })
      .pipe(
        catchError(err => {
          this.error.set(err.error?.message || 'Erreur lors de la connexion');
          return of(null);
        }),
        finalize(() => {
          this.loading.set(false);
        })
      )
      .subscribe({
        next: (res) => {
          if (res?.success && res.data) {
            this.authService.redirectBasedOnRole(res.data.role);
          } else if (res) {
            this.error.set(res.message || 'Erreur lors de la connexion');
          }
        }
      });
  }
}