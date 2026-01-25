import { createReducer, on } from '@ngrx/store';
import { Delivery, DeliveryDetails, SearchDeliveryRequest } from '../../models/delivery.model';
import * as DeliveryActions from './delivery.actions';

export interface DeliveryState {
  deliveries: Delivery[];
  currentDelivery: DeliveryDetails | null;
  filters: Partial<SearchDeliveryRequest>;
  totalElements: number;
  totalPages: number;
  currentPage: number;
  loading: boolean;
  error: string | null;
}

export const initialState: DeliveryState = {
  deliveries: [],
  currentDelivery: null,
  filters: {},
  totalElements: 0,
  totalPages: 0,
  currentPage: 0,
  loading: false,
  error: null
};

export const deliveryReducer = createReducer(
  initialState,
  on(DeliveryActions.loadDeliveries, (state, { request }) => ({
    ...state,
    loading: true,
    error: null,
    filters: { ...state.filters, ...request }
  })),
  on(DeliveryActions.loadDeliveriesSuccess, (state, { deliveries, totalElements, totalPages, currentPage }) => ({
    ...state,
    deliveries,
    totalElements,
    totalPages,
    currentPage,
    loading: false
  })),
  on(DeliveryActions.loadDeliveriesFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),
  on(DeliveryActions.loadMyDeliveries, (state) => ({ ...state, loading: true, error: null })),
  on(DeliveryActions.loadMyDeliveriesSuccess, (state, { deliveries, totalElements, totalPages, currentPage }) => ({
    ...state,
    deliveries,
    totalElements,
    totalPages,
    currentPage,
    loading: false
  })),
  on(DeliveryActions.loadMyDeliveriesFailure, (state, { error }) => ({ ...state, loading: false, error })),
  on(DeliveryActions.loadDeliveryById, (state) => ({ ...state, loading: true, error: null })),
  on(DeliveryActions.loadDeliveryByIdSuccess, (state, { delivery }) => ({
    ...state,
    currentDelivery: delivery,
    loading: false
  })),
  on(DeliveryActions.loadDeliveryByIdFailure, (state, { error }) => ({ ...state, loading: false, error })),
  on(DeliveryActions.createDelivery, (state) => ({ ...state, loading: true, error: null })),
  on(DeliveryActions.createDeliverySuccess, (state, { delivery }) => ({
    ...state,
    currentDelivery: delivery,
    deliveries: [delivery as unknown as Delivery, ...state.deliveries],
    loading: false
  })),
  on(DeliveryActions.createDeliveryFailure, (state, { error }) => ({ ...state, loading: false, error })),
  on(DeliveryActions.updateDeliveryStatusSuccess, (state, { delivery }) => ({
    ...state,
    currentDelivery: delivery,
    deliveries: state.deliveries.map(d => (d.id === delivery.id ? { ...d, status: delivery.status as any } : d))
  })),
  on(DeliveryActions.assignCollectingCourierSuccess, (state, { delivery }) => ({
    ...state,
    currentDelivery: delivery
  })),
  on(DeliveryActions.assignShippingCourierSuccess, (state, { delivery }) => ({
    ...state,
    currentDelivery: delivery
  })),
  on(DeliveryActions.setFilters, (state, { filters }) => ({
    ...state,
    filters: { ...state.filters, ...filters }
  })),
  on(DeliveryActions.clearCurrentDelivery, (state) => ({
    ...state,
    currentDelivery: null
  }))
);

