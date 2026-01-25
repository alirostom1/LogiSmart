import { createFeatureSelector, createSelector } from '@ngrx/store';
import { DeliveryState } from './delivery.reducer';

export const selectDeliveryState = createFeatureSelector<DeliveryState>('delivery');
export const selectDeliveries = createSelector(selectDeliveryState, (state) => state.deliveries);
export const selectCurrentDelivery = createSelector(selectDeliveryState, (state) => state.currentDelivery);
export const selectDeliveryFilters = createSelector(selectDeliveryState, (state) => state.filters);
export const selectDeliveryLoading = createSelector(selectDeliveryState, (state) => state.loading);
export const selectDeliveryError = createSelector(selectDeliveryState, (state) => state.error);
export const selectDeliveryPagination = createSelector(selectDeliveryState, (state) => ({
  totalElements: state.totalElements,
  totalPages: state.totalPages,
  currentPage: state.currentPage
}));

