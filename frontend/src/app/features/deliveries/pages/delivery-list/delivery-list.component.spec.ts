import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DeliveryListComponent } from './delivery-list.component';
import { DeliveryService } from '../../../../core/services/delivery.service';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { DeliveryStatus, DeliveryPriority } from '../../../../core/models/delivery.model';

describe('DeliveryListComponent', () => {
  let component: DeliveryListComponent;
  let fixture: ComponentFixture<DeliveryListComponent>;
  let deliveryService: any;
  let router: any;

  beforeEach(async () => {
    const deliveryServiceMock = {
      searchDeliveries: vi.fn()
    };
    const routerMock = {
      navigate: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [DeliveryListComponent],
      providers: [
        { provide: DeliveryService, useValue: deliveryServiceMock },
        { provide: Router, useValue: routerMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DeliveryListComponent);
    component = fixture.componentInstance;
    deliveryService = TestBed.inject(DeliveryService);
    router = TestBed.inject(Router);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load deliveries on init', () => {
    const mockResponse = {
      success: true,
      data: {
        content: [{ id: 1, trackingNumber: 'TR001' }],
        totalElements: 1,
        totalPages: 1,
        number: 0
      }
    } as any;

    deliveryService.searchDeliveries.mockReturnValue(of(mockResponse));

    component.ngOnInit();

    expect(deliveryService.searchDeliveries).toHaveBeenCalled();
    expect(component.deliveries().length).toBe(1);
    expect(component.loading()).toBe(false);
  });

  it('should handle search', () => {
    const mockResponse = {
      success: true,
      data: {
        content: [],
        totalElements: 0,
        totalPages: 0,
        number: 0
      }
    } as any;

    deliveryService.searchDeliveries.mockReturnValue(of(mockResponse));

    component.onSearch();

    expect(component.currentPage()).toBe(0);
    expect(deliveryService.searchDeliveries).toHaveBeenCalled();
  });

  it('should handle errors when loading deliveries', () => {
    deliveryService.searchDeliveries.mockReturnValue(
      throwError(() => new Error('Network error'))
    );

    component.loadDeliveries();

    expect(component.error()).toBe('Erreur de chargement');
    expect(component.loading()).toBe(false);
  });

  it('should navigate to delivery details', () => {
    const deliveryId = 123;

    component.viewDetails(deliveryId);

    expect(router.navigate).toHaveBeenCalledWith(['/deliveries', deliveryId]);
  });

  it('should reset search form', () => {
    component.searchForm.status = DeliveryStatus.DELIVERED;
    component.currentPage.set(2);

    const mockResponse = {
      success: true,
      data: {
        content: [],
        totalElements: 0,
        totalPages: 0,
        number: 0
      }
    } as any;

    deliveryService.searchDeliveries.mockReturnValue(of(mockResponse));

    component.onReset();

    expect(component.searchForm.status).toBeUndefined();
    expect(component.currentPage()).toBe(0);
  });

  it('should change page', () => {
    component.totalPages.set(5);
    const mockResponse = {
      success: true,
      data: {
        content: [],
        totalElements: 0,
        totalPages: 5,
        number: 2
      }
    } as any;

    deliveryService.searchDeliveries.mockReturnValue(of(mockResponse));

    component.onPageChange(2);

    expect(component.currentPage()).toBe(2);
    expect(deliveryService.searchDeliveries).toHaveBeenCalled();
  });

  it('should not change page if out of bounds', () => {
    component.totalPages.set(5);
    component.currentPage.set(2);

    component.onPageChange(-1);
    expect(component.currentPage()).toBe(2);

    component.onPageChange(10);
    expect(component.currentPage()).toBe(2);
  });

  it('should return correct status class', () => {
    expect(component.getStatusClass(DeliveryStatus.DELIVERED)).toBe('bg-green-100 text-green-800');
    expect(component.getStatusClass(DeliveryStatus.IN_TRANSIT)).toBe('bg-indigo-100 text-indigo-800');
  });

  it('should return correct priority class', () => {
    expect(component.getPriorityClass(DeliveryPriority.HIGH)).toBe('bg-red-100 text-red-800');
    expect(component.getPriorityClass(DeliveryPriority.LOW)).toBe('bg-gray-100 text-gray-800');
  });
});