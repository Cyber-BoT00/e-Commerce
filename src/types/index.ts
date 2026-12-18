export interface ProductMedia {
  fileId: string;
  type: 'image' | 'video';
}

export interface ProductVariant {
  id: string;
  label: string;       // e.g., "M", "XL", "Red / 128GB", "100ml"
  color?: string;      // Optional color note
  price: number;       // Variant selling price
  compareAt?: number;  // Optional variant MRP
  stock: number;       // Stock for this variant
}

export interface ProductReview {
  id: string;
  product_id: string;
  user_id?: string | null;
  reviewer_name: string;
  rating: number;
  title?: string | null;
  comment: string;
  is_verified: boolean;
  created_at: string;
}

export interface PaymentOptions {
  upi?: boolean;
  cod?: boolean;
  online?: boolean;
}

export interface ShippingAddress {
  fullName?: string;
  phone?: string;
  address?: string;
  city?: string;
  pincode?: string;
}

export interface Product {
  id: string;
  title: string;
  description: string;
  brand?: string | null;
  category: string;
  sub_category?: string | null;
  source_platform: 'Meesho' | 'Amazon' | 'Flipkart' | 'Other';
  base_price: number;
  compare_at_price?: number | null;
  media: ProductMedia[];
  highlights?: string[];
  specifications?: Record<string, string>;
  variants?: ProductVariant[];
  delivery_estimate?: string | null;
  return_policy?: string | null;
  warranty?: string | null;
  stock_count?: number | null;
  origin_country?: string | null;
  rating_avg?: number | null;
  rating_count?: number | null;
  payment_options?: PaymentOptions;
  is_active: boolean;
  expires_at: string;
  created_at: string;
}

export interface CartItem {
  productId: string;
  title: string;
  price: number;
  qty: number;
  size: string;
  imageId?: string;
  imageFileId?: string;
  payment_options?: PaymentOptions;
}

export interface Order {
  id: string;
  user_id?: string | null;
  customer_name?: string | null;
  customer_phone?: string | null;
  shipping_address?: ShippingAddress | null;
  items: CartItem[];
  total_amount: number;
  payment_method?: string | null;
  payment_status?: string | null;
  upi_ref_id?: string | null;
  status: string;
  created_at: string;
}