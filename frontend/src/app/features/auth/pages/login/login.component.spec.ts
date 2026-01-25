import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoginComponent } from './login.component';
import { AuthService } from '../../../../core/services/auth.service';
import { Router, ActivatedRoute } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let authService: any;

  beforeEach(async () => {
    const authServiceMock = {
      login: vi.fn(),
      redirectBasedOnRole: vi.fn()
    };
    const routerMock = {
      navigate: vi.fn()
    };
    const activatedRouteMock = {
      snapshot: { params: {} }
    };

    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [
        { provide: AuthService, useValue: authServiceMock },
        { provide: Router, useValue: routerMock },
        { provide: ActivatedRoute, useValue: activatedRouteMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    authService = TestBed.inject(AuthService);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not submit when form is invalid', () => {
    component.login();
    
    expect(component.error()).toBe('Veuillez remplir tous les champs');
    expect(authService.login).not.toHaveBeenCalled();
  });

  it('should login successfully and redirect', () => {
    component.loginForm.patchValue({
      email: 'test@example.com',
      password: 'password123'
    });
    
    const mockResponse = { 
      success: true, 
      data: { 
        role: 'user',
        tokenPair: {} as any,
        personResponse: {} as any
      }, 
      message: '',
      timestamp: new Date().toISOString()
    } as any;
    
    authService.login.mockReturnValue(of(mockResponse));
    
    component.login();
    
    expect(authService.login).toHaveBeenCalledWith({ 
      email: 'test@example.com', 
      password: 'password123' 
    });
    expect(authService.redirectBasedOnRole).toHaveBeenCalledWith('user');
  });

  it('should handle login error', () => {
    component.loginForm.patchValue({
      email: 'test@example.com',
      password: 'wrongpassword'
    });
    authService.login.mockReturnValue(
      throwError(() => ({ error: { message: 'Invalid credentials' } }))
    );
    
    component.login();
    
    expect(component.error()).toBe('Invalid credentials');
  });
});