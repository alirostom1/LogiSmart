import { apiClient } from "../lib/apiClient";
import type {
    ApiResponse,
    PaginatedResponse,
    ProductResponse,
    CreateProductRequest,
    UpdateProductRequest,
} from "../types";

export const productService = {
    async getMyProducts(page: number = 0, size: number = 100) {
        const params = new URLSearchParams();
        params.set("page", page.toString());
        params.set("size", size.toString());

        const response = await apiClient.get<ApiResponse<PaginatedResponse<ProductResponse>>>(
            `products/my-products?${params.toString()}`
        );
        return response.data;
    },

    async getProductById(id: number) {
        const response = await apiClient.get<ApiResponse<ProductResponse>>(
            `products/${id}`
        );
        return response.data;
    },

    async createProduct(request: CreateProductRequest) {
        const response = await apiClient.post<ApiResponse<ProductResponse>>(
            "products",
            request
        );
        return response.data;
    },

    async updateProduct(id: number, request: UpdateProductRequest) {
        const response = await apiClient.put<ApiResponse<ProductResponse>>(
            `products/${id}`,
            request
        );
        return response.data;
    },

    async deleteProduct(id: number) {
        const response = await apiClient.delete<ApiResponse<void>>(
            `products/${id}`
        );
        return response.data;
    },
};
