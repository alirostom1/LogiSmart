import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormArray, FormControl, FormGroup, ReactiveFormsModule, FormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { DeliveryService } from '../../../../core/services/delivery.service';
import { ProductService } from '../../../../core/services/product.service';
import { CreateDeliveryRequest, DeliveryProductRequest, ProductResponse, DeliveryPriority } from '../../../../core/models/delivery.model';

@Component({
  selector: 'app-create-delivery',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './create-delivery.component.html'
})
export class CreateDeliveryComponent implements OnInit {
  deliveryService = inject(DeliveryService);
  productService = inject(ProductService);
  router = inject(Router);

  loading = signal(false);
  error = signal<string | null>(null);
  success = signal<string | null>(null);

  deliveryForm = new FormGroup({
    description: new FormControl('', [Validators.required]),
    weight: new FormControl<number | null>(null, [Validators.required, Validators.min(0.01)]),
    priority: new FormControl('MEDIUM', [Validators.required]),
    pickupAddress: new FormControl('', [Validators.required]),
    pickupPostalCode: new FormControl('', [Validators.required, Validators.pattern(/^[0-9]{5}$/)]),
    shippingAddress: new FormControl('', [Validators.required]),
    shippingPostalCode: new FormControl('', [Validators.required, Validators.pattern(/^[0-9]{5}$/)]),
    recipientData: new FormGroup({
      name: new FormControl(''),
      email: new FormControl('', [Validators.required, Validators.email]),
      phone: new FormControl('', [Validators.required])
    }),
    products: new FormArray([])
  });

  availableProducts = signal<ProductResponse[]>([]);
  selectedProducts: Array<{ product: ProductResponse | null; quantity: number }> = [];
  priorityOptions = ['LOW', 'MEDIUM', 'HIGH'];

  ngOnInit() {
    this.loadProducts();
    this.selectedProducts.push({ product: null, quantity: 1 });
  }

  loadProducts() {
    this.productService.getMyProducts(0, 1000).subscribe({
      next: (res) => {
        if (res?.success && res.data) {
          this.availableProducts.set(res.data.content || []);
        }
      },
      error: () => {
        console.error('Failed to load products');
      }
    });
  }

  addProductRow() {
    this.selectedProducts.push({ product: null, quantity: 1 });
  }

  removeProductRow(index: number) {
    this.selectedProducts.splice(index, 1);
  }

  createDelivery() {
    if (this.deliveryForm.invalid) {
      this.deliveryForm.markAllAsTouched();
      this.error.set('Veuillez remplir tous les champs requis');
      return;
    }

    this.loading.set(true);
    this.error.set(null);
    this.success.set(null);

    const products: DeliveryProductRequest[] = this.selectedProducts
      .filter(sp => sp.product && sp.quantity > 0)
      .map(sp => ({
        productId: sp.product!.id,
        quantity: sp.quantity
      }));

    const formValues = this.deliveryForm.value;

    const request: CreateDeliveryRequest = {
      description: formValues.description || '',
      weight: formValues.weight || 0,
      priority: (formValues.priority as DeliveryPriority) || 'MEDIUM',
      pickupAddress: formValues.pickupAddress || '',
      pickupPostalCode: formValues.pickupPostalCode || '',
      shippingAddress: formValues.shippingAddress || '',
      shippingPostalCode: formValues.shippingPostalCode || '',
      recipientData: {
        name: formValues.recipientData?.name || '',
        email: formValues.recipientData?.email || '',
        phone: formValues.recipientData?.phone || ''
      },
      products: products.length > 0 ? products : undefined
    };

    this.deliveryService.createDelivery(request).subscribe({
      next: (res) => {
        if (res?.success && res.data) {
          this.success.set('Livraison créée avec succès');
          setTimeout(() => {
            if (res.data) {
              this.router.navigate(['/deliveries', res.data.id]);
            }
          }, 2000);
        }
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Erreur lors de la création de la livraison');
        this.loading.set(false);
      }
    });
  }

  goBack() {
    this.router.navigate(['/dashboard']);
  }
}