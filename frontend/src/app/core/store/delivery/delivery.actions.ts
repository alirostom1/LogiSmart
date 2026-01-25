import { createAction, props } from '@ngrx/store';
import { Delivery, DeliveryDetails, SearchDeliveryRequest, UpdateDeliveryStatusRequest, AssignDeliveryRequest, CreateDeliveryRequest } from '../../models/delivery.model';

export const loadDeliveries = createAction('[Delivery] Load Deliveries', props<{ request: SearchDeliveryRequest }>());
export const loadDeliveriesSuccess = createAction('[Delivery] Load Deliveries Success', props<{ deliveries: Delivery[]; totalElements: number; totalPages: number; currentPage: number }>());
export const loadDeliveriesFailure = createAction('[Delivery] Load Deliveries Failure', props<{ error: string }>());

export const loadMyDeliveries = createAction('[Delivery] Load My Deliveries', props<{ page?: number; size?: number }>());
export const loadMyDeliveriesSuccess = createAction('[Delivery] Load My Deliveries Success', props<{ deliveries: Delivery[]; totalElements: number; totalPages: number; currentPage: number }>());
export const loadMyDeliveriesFailure = createAction('[Delivery] Load My Deliveries Failure', props<{ error: string }>());

export const loadDeliveryById = createAction('[Delivery] Load Delivery By ID', props<{ id: number }>());
export const loadDeliveryByIdSuccess = createAction('[Delivery] Load Delivery By ID Success', props<{ delivery: DeliveryDetails }>());
export const loadDeliveryByIdFailure = createAction('[Delivery] Load Delivery By ID Failure', props<{ error: string }>());

export const createDelivery = createAction('[Delivery] Create Delivery', props<{ request: CreateDeliveryRequest }>());
export const createDeliverySuccess = createAction('[Delivery] Create Delivery Success', props<{ delivery: DeliveryDetails }>());
export const createDeliveryFailure = createAction('[Delivery] Create Delivery Failure', props<{ error: string }>());

export const updateDeliveryStatus = createAction('[Delivery] Update Status', props<{ id: number; request: UpdateDeliveryStatusRequest }>());
export const updateDeliveryStatusSuccess = createAction('[Delivery] Update Status Success', props<{ delivery: DeliveryDetails }>());
export const updateDeliveryStatusFailure = createAction('[Delivery] Update Status Failure', props<{ error: string }>());

export const assignCollectingCourier = createAction('[Delivery] Assign Collecting Courier', props<{ id: number; request: AssignDeliveryRequest }>());
export const assignCollectingCourierSuccess = createAction('[Delivery] Assign Collecting Courier Success', props<{ delivery: DeliveryDetails }>());

export const assignShippingCourier = createAction('[Delivery] Assign Shipping Courier', props<{ id: number; request: AssignDeliveryRequest }>());
export const assignShippingCourierSuccess = createAction('[Delivery] Assign Shipping Courier Success', props<{ delivery: DeliveryDetails }>());

export const setFilters = createAction('[Delivery] Set Filters', props<{ filters: Partial<SearchDeliveryRequest> }>());
export const clearCurrentDelivery = createAction('[Delivery] Clear Current Delivery');
