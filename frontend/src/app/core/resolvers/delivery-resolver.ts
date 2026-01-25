import { ResolveFn } from '@angular/router';
import { DeliveryService } from '../services/delivery.service';
import { inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '../models/user.model';
import { DeliveryDetails } from '../models/delivery.model';

export const deliveryResolver: ResolveFn<Observable<ApiResponse<DeliveryDetails>>> = (route, state) => {
  const deliveryService = inject(DeliveryService);
  const deliveryId = route.paramMap.get("id");
  const id = Number(deliveryId);
  return deliveryService.getDeliveryById(id);
};
