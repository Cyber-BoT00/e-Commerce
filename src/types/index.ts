export type Platform = 'Meesho' | 'Amazon' | 'Flipkart' | 'Other';

export interface ProductVariant {
  size: string;
  price: number;
  stock: number;
}

export interface ProductMedia {
  fileId: string;
  type: 'image' | 'video';
}

export interface PaymentOptions {
  cod: boolean;
  upi: boolean;
  online: boolean;
}

export interface Product {
  id: string;
  title: string;
  description: string | null;
  category: string;
  source_platform: Platform;
  source_url?: string | null;
  base_price: number;
  compare_at_price?: number | null;
  variants: ProductVariant[];
  payment_options: PaymentOptions;
  media: ProductMedia[];
  active_days: number;
  published_at: string;
  expires_at: string;
  is_active: boolean;
  created_at: string;
}

export interface CartItem {
  productId: string;
  title: string;
  size: string;
  price: number;
  qty: number;
  imageFileId?: string;
  payment_options: PaymentOptions;
}

export interface Order {
  id: string;
  user_id: string;
  items: CartItem[];
  total_amount: number;
  payment_method: 'UPI' | 'COD' | 'Online';
  upi_ref_id?: string | null;
  shipping_address: {
    fullName: string;
    phone: string;
    address: string;
    city: string;
    pincode: string;
  };
  status: 'pending' | 'verified' | 'shipped' | 'delivered' | 'cancelled';
  created_at: string;
}