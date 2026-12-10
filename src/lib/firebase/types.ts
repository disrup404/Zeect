export type FirestoreCategory = {
  id: string;
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
  sortOrder?: number;
  isActive?: boolean;
  createdAt?: string;
};

export type FirestoreProductImage = { url: string; alt?: string };

export type FirestoreProduct = {
  id: string;
  name: string;
  slug: string;
  sku: string;
  categoryId: string;
  categoryName?: string;
  categorySlug?: string;
  shortDescription?: string;
  description?: string;
  priceKobo: number;
  compareAtPriceKobo?: number | null;
  stockQuantity: number;
  reservedQuantity: number;
  isActive: boolean;
  isPublished: boolean;
  isFeatured: boolean;
  images?: FirestoreProductImage[];
  createdAt?: string;
  updatedAt?: string;
};

export type FirestoreOrderItem = {
  productId?: string;
  productName: string;
  productSku?: string;
  unitPriceKobo: number;
  quantity: number;
  lineTotalKobo: number;
};

export type FirestoreOrder = {
  id: string;
  orderNumber: string;
  userId?: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  totalKobo: number;
  subtotalKobo?: number;
  shippingFeeKobo?: number;
  currency?: string;
  status: string;
  paymentStatus: string;
  createdAt: string;
  updatedAt?: string;
  items: FirestoreOrderItem[];
  reservationExpiresAt?: string | null;
  paymentReference?: string;
  shippingCarrier?: string | null;
  trackingCode?: string | null;
  shippedAt?: string | null;
  deliveredAt?: string | null;
};
