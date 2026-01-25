import { createReducer, on } from '@ngrx/store';
import { AuthData } from '../../models/user.model';
import * as AuthActions from './auth.actions';

export interface AuthState {
  user: AuthData | null;
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
}

export const initialState: AuthState = {
  user: null,
  loading: false,
  error: null,
  isAuthenticated: false
};

export const authReducer = createReducer(
  initialState,
  on(AuthActions.login, (state) => ({ ...state, loading: true, error: null })),
  on(AuthActions.loginSuccess, (state, { authData }) => ({
    ...state,
    user: authData,
    loading: false,
    isAuthenticated: true
  })),
  on(AuthActions.loginFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
    isAuthenticated: false
  })),
  on(AuthActions.register, (state) => ({ ...state, loading: true, error: null })),
  on(AuthActions.registerSuccess, (state, { authData }) => ({
    ...state,
    user: authData,
    loading: false,
    isAuthenticated: true
  })),
  on(AuthActions.registerFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
    isAuthenticated: false
  })),
  on(AuthActions.logout, () => initialState),
  on(AuthActions.loadUserFromStorage, (state, { authData }) => ({
    ...state,
    user: authData,
    isAuthenticated: !!authData
  }))
);

