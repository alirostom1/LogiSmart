import { ActionReducerMap } from '@ngrx/store';
import { AuthState, authReducer } from './auth/auth.reducer';
import { DeliveryState, deliveryReducer } from './delivery/delivery.reducer';

export interface AppState {
  auth: AuthState;
  delivery: DeliveryState;
}

export const reducers: ActionReducerMap<AppState> = {
  auth: authReducer,
  delivery: deliveryReducer
};

