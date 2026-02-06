
export type UserRole = 'ROLE_MANAGER' | 'ROLE_COURIER' | 'ROLE_SENDER' | 'ROLE_ADMIN';

export const UserRole = {
    ROLE_MANAGER: 'ROLE_MANAGER',
    ROLE_COURIER: 'ROLE_COURIER',
    ROLE_SENDER: 'ROLE_SENDER',
    ROLE_ADMIN: 'ROLE_ADMIN',
} as const;

export interface LoginRequest {
    email: string;
    password: string;
}

export interface RegisterRequest {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    phone: string;
}

export interface TokenPair {
    accessToken: string;
    refreshToken: string;
    tokenType: string;
    accessTokenExpiresIn: number;
    refreshTokenExpiresIn: number;
}

export interface PersonResponse {
    id: string;
    lastName: string;
    firstName: string;
    email: string;
    phone: string;
}

export interface AuthData {
    tokenPair: TokenPair;
    personResponse: PersonResponse;
    role: UserRole;
}

export interface AuthResponse {
    success: boolean;
    message: string;
    data: AuthData;
    timestamp: number;
}

export interface ApiResponse<T> {
    success: boolean;
    message?: string;
    data?: T;
    timestamp?: number;
}

export interface PaginatedResponse<T> {
    content: T[];
    totalElements: number;
    totalPages: number;
    number: number;
    size: number;
}

export type DeliveryStatus = 'CREATED' | 'COLLECTED' | 'IN_STOCK' | 'IN_TRANSIT' | 'DELIVERED';

export const DeliveryStatus = {
    CREATED: 'CREATED',
    COLLECTED: 'COLLECTED',
    IN_STOCK: 'IN_STOCK',
    IN_TRANSIT: 'IN_TRANSIT',
    DELIVERED: 'DELIVERED',
} as const;

export type DeliveryPriority = 'LOW' | 'MEDIUM' | 'HIGH';

export const DeliveryPriority = {
    LOW: 'LOW',
    MEDIUM: 'MEDIUM',
    HIGH: 'HIGH',
} as const;

export interface Delivery {
    id: number;
    description: string;
    destinationCity: string;
    trackingNumber: string;
    weight: number;
    status: DeliveryStatus;
    priority: DeliveryPriority;
    recipientName: string;
    senderName: string;
    pickupZoneName: string;
    shippingZoneName: string;
    collectingCourierName: string | null;
    shippingCourierName: string | null;
    createdAt: string;
    updatedAt: string;
}

export interface DeliveryDetails {
    id: number;
    description: string;
    destinationCity?: string | null;
    weight: number;
    status: string;
    priority: string;
    trackingNumber: string;
    sender: SenderResponse;
    recipient: RecipientResponse;
    collectingCourier: CourierResponse | null;
    shippingCourier: CourierResponse | null;
    pickupZone?: ZoneResponse | null;
    shippingZone?: ZoneResponse | null;
    products: ProductInDelivery[];
    history: DeliveryHistory[];
    createdAt: string;
    updatedAt: string;
}

export interface DeliveryTracking {
    id: string;
    description: string;
    currentStatus: DeliveryStatus;
    trackingNumber: string;
    destinationCity: string;
    recipientName: string;
    senderName: string;
    collectingCourierName: string | null;
    shippingCourierName: string | null;
    lastUpdate: string;
}

export interface CreateDeliveryRequest {
    description: string;
    weight: number;
    priority?: string;
    pickupAddress: string;
    pickupPostalCode: string;
    shippingAddress: string;
    shippingPostalCode: string;
    recipientData: RecipientRequest;
    products?: DeliveryProductRequest[];
}

export interface RecipientRequest {
    name: string;
    email: string;
    phone: string;
}

export interface DeliveryProductRequest {
    productId: number;
    quantity: number;
}

export interface SearchDeliveryRequest {
    searchTerm?: string;
    status?: DeliveryStatus;
    priority?: DeliveryPriority;
    pickupZoneId?: number;
    deliveryZoneId?: number;
    city?: string;
    courierId?: string;
    senderId?: string;
    phone?: string;
    page?: number;
    size?: number;
    sortBy?: string;
    sortOrder?: 'ASC' | 'DESC';
}

export interface UpdateDeliveryStatusRequest {
    status: DeliveryStatus;
}

export interface AssignDeliveryRequest {
    courierId: number;
}

export interface DeliveryHistory {
    id: string;
    status: DeliveryStatus;
    comment?: string | null;
    updatedAt: string;
}

export interface ProductInDelivery {
    id: number;
    productId: number;
    productName: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
}


export interface SenderResponse {
    id: string;
    lastName: string;
    firstName: string;
    email: string;
    phone: string;
    totalDeliveriesSent?: number;
    activeDeliveries?: number;
}

export interface RecipientResponse {
    id: string;
    firstName?: string;
    lastName?: string;
    name?: string;
    email: string;
    phone: string;
    totalDeliveriesReceived?: number;
    pendingDeliveries?: number;
}

export interface UpdatePersonRequest {
    lastName: string;
    firstName: string;
    email: string;
    phone: string;
    address: string;
}


export interface CourierResponse {
    id: number;
    lastName: string;
    firstName: string;
    vehicle: string;
    email: string;
    phoneNumber: string;
    zone: ZoneResponse | null;
    createdAt: string;
    updatedAt: string;
}

export interface CreateCourierRequest {
    lastName: string;
    firstName: string;
    email: string;
    password: string;
    vehicle: string;
    phone: string;
    zoneId: number;
}

export interface UpdateCourierRequest {
    lastName: string;
    firstName: string;
    vehicle: string;
    email: string;
    phoneNumber: string;
    zoneId: number;
}

export interface ZoneResponse {
    id: number;
    name: string;
    code: string;
    active: boolean;
    totalPostalCodes: number;
    postalCodes: string[];
    createdAt: string;
    updatedAt: string;
}

export interface CreateZoneRequest {
    name: string;
    code: string;
    active: boolean;
    postalCodes: string[];
}

export interface UpdateZoneRequest {
    name: string;
    code: string;
    active: boolean;
    postalCodes: string[];
}

export interface PostalCodesRequest {
    postalCodes: string[];
}

export interface ProductResponse {
    id: number;
    name: string;
    description?: string;
    category?: string;
    unitPrice: number;
    weight?: number;
    createdAt?: string;
    updatedAt?: string;
}

export interface CreateProductRequest {
    name: string;
    description?: string;
    category?: string;
    unitPrice: number;
    weight?: number;
}

export interface UpdateProductRequest {
    name: string;
    description?: string;
    category?: string;
    unitPrice: number;
    weight?: number;
}
