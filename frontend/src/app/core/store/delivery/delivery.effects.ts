import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { catchError, map, switchMap, tap } from 'rxjs/operators';
import { DeliveryService } from '../../services/delivery.service';
import * as DeliveryActions from './delivery.actions';

@Injectable()
export class DeliveryEffects {
  private actions$ = inject(Actions);
  private deliveryService = inject(DeliveryService);
  private router = inject(Router);

  loadDeliveries$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DeliveryActions.loadDeliveries),
      switchMap(({ request }) =>
        this.deliveryService.searchDeliveries(request).pipe(
          map((response) =>
            response.success && response.data
              ? DeliveryActions.loadDeliveriesSuccess({
                  deliveries: response.data.content || [],
                  totalElements: response.data.totalElements || 0,
                  totalPages: response.data.totalPages || 0,
                  currentPage: response.data.number || 0
                })
              : DeliveryActions.loadDeliveriesFailure({ error: response.message || 'Failed to load deliveries' })
          ),
          catchError((error) => of(DeliveryActions.loadDeliveriesFailure({ error: error.error?.message || 'Failed to load deliveries' })))
        )
      )
    )
  );

  loadMyDeliveries$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DeliveryActions.loadMyDeliveries),
      switchMap(({ page = 0, size = 10 }) =>
        this.deliveryService.getMyDeliveries(page, size).pipe(
          map((response) =>
            response.success && response.data
              ? DeliveryActions.loadMyDeliveriesSuccess({
                  deliveries: response.data.content || [],
                  totalElements: response.data.totalElements || 0,
                  totalPages: response.data.totalPages || 0,
                  currentPage: response.data.number || 0
                })
              : DeliveryActions.loadMyDeliveriesFailure({ error: response.message || 'Failed to load my deliveries' })
          ),
          catchError((error) => of(DeliveryActions.loadMyDeliveriesFailure({ error: error.error?.message || 'Failed to load my deliveries' })))
        )
      )
    )
  );

  loadDeliveryById$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DeliveryActions.loadDeliveryById),
      switchMap(({ id }) =>
        this.deliveryService.getDeliveryById(id).pipe(
          map((response) =>
            response.success && response.data
              ? DeliveryActions.loadDeliveryByIdSuccess({ delivery: response.data })
              : DeliveryActions.loadDeliveryByIdFailure({ error: response.message || 'Delivery not found' })
          ),
          catchError((error) => of(DeliveryActions.loadDeliveryByIdFailure({ error: error.error?.message || 'Failed to load delivery' })))
        )
      )
    )
  );

  createDelivery$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DeliveryActions.createDelivery),
      switchMap(({ request }) =>
        this.deliveryService.createDelivery(request).pipe(
          map((response) =>
            response.success && response.data
              ? DeliveryActions.createDeliverySuccess({ delivery: response.data })
              : DeliveryActions.createDeliveryFailure({ error: response.message || 'Failed to create delivery' })
          ),
          catchError((error) => of(DeliveryActions.createDeliveryFailure({ error: error.error?.message || 'Failed to create delivery' })))
        )
      )
    )
  );

  createDeliverySuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(DeliveryActions.createDeliverySuccess),
        tap(({ delivery }) => this.router.navigate(['/deliveries', delivery.id]))
      ),
    { dispatch: false }
  );

  updateDeliveryStatus$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DeliveryActions.updateDeliveryStatus),
      switchMap(({ id, request }) =>
        this.deliveryService.updateDeliveryStatus(id, request).pipe(
          map((response) =>
            response.success && response.data
              ? DeliveryActions.updateDeliveryStatusSuccess({ delivery: response.data })
              : DeliveryActions.updateDeliveryStatusFailure({ error: response.message || 'Failed to update status' })
          ),
          catchError((error) => of(DeliveryActions.updateDeliveryStatusFailure({ error: error.error?.message || 'Failed to update status' })))
        )
      )
    )
  );

  assignCollectingCourier$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DeliveryActions.assignCollectingCourier),
      switchMap(({ id, request }) =>
        this.deliveryService.assignCollectingCourier(id, request).pipe(
          map((response) =>
            response.success && response.data
              ? DeliveryActions.assignCollectingCourierSuccess({ delivery: response.data })
              : DeliveryActions.loadDeliveryByIdFailure({ error: response.message || 'Failed to assign courier' })
          ),
          catchError((error) => of(DeliveryActions.loadDeliveryByIdFailure({ error: error.error?.message || 'Failed to assign courier' })))
        )
      )
    )
  );

  assignShippingCourier$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DeliveryActions.assignShippingCourier),
      switchMap(({ id, request }) =>
        this.deliveryService.assignShippingCourier(id, request).pipe(
          map((response) =>
            response.success && response.data
              ? DeliveryActions.assignShippingCourierSuccess({ delivery: response.data })
              : DeliveryActions.loadDeliveryByIdFailure({ error: response.message || 'Failed to assign courier' })
          ),
          catchError((error) => of(DeliveryActions.loadDeliveryByIdFailure({ error: error.error?.message || 'Failed to assign courier' })))
        )
      )
    )
  );
}

