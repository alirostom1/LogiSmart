import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Form, FormControl, FormGroup, FormsModule,ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';
import { catchError, finalize } from 'rxjs/operators';
import { of } from 'rxjs';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, ReactiveFormsModule],
  templateUrl: './register.component.html'
})
export class RegisterComponent {
  authService = inject(AuthService);
  router = inject(Router);

  registerForm = new FormGroup({
    firstName: new FormControl('',Validators.required),
    lastName: new FormControl('',Validators.required),
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('',[Validators.required,Validators.minLength(6)]),
    confirmPassword: new FormControl('',[Validators.required]),
    phone: new FormControl('',[Validators.required, Validators.pattern('^[0-9]+$')])
  });

  
  loading = signal(false);
  error = signal('');

  register() {
    if (this.registerForm.value.password !== this.registerForm.value.confirmPassword) {
      this.error.set('Les mots de passe ne correspondent pas');
      return;
    }



    this.loading.set(true);
    this.error.set('');

    this.authService.register({
      firstName: this.registerForm.value.firstName ?? '',
      lastName: this.registerForm.value.lastName ?? '',
      email: this.registerForm.value.email ?? '',
      password: this.registerForm.value.password ?? '',
      phone: this.registerForm.value.phone ?? ''
    })
      .pipe(
        catchError(err => {
          this.error.set(err.error?.message || 'Erreur lors de l\'inscription');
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
            this.error.set(res.message || 'Erreur lors de l\'inscription');
          }
        }
      });
  }
}

