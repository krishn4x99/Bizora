export interface DayHours {
  open: string;
  close: string;
  closed: boolean;
}

export interface OpeningHours {
  monday: DayHours;
  tuesday: DayHours;
  wednesday: DayHours;
  thursday: DayHours;
  friday: DayHours;
  saturday: DayHours;
  sunday: DayHours;
}

export interface SocialLinks {
  instagram?: string;
  facebook?: string;
  twitter?: string;
  linkedin?: string;
  youtube?: string;
  whatsapp?: string;
  website?: string;
}

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  phone: string;
  avatar_url: string;
  role: 'owner' | 'admin' | 'staff';
  created_at: string;
  updated_at: string;
}

export interface AccountEntitlement {
  id: string;
  user_id: string;
  plan_code: 'free' | 'lifetime_v1';
  has_lifetime_access: boolean;
  activated_at: string | null;
  payment_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface PaymentRecord {
  id: string;
  user_id: string;
  provider: 'razorpay';
  plan_code: 'lifetime_v1';
  amount_paise: number;
  currency: string;
  razorpay_order_id: string;
  razorpay_payment_id: string | null;
  status: 'created' | 'authorized' | 'captured' | 'failed' | 'refunded';
  webhook_verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface Business {
  id: string;
  owner_id: string;
  name: string;
  slug: string;
  category: string;
  description: string;
  logo_url: string;
  phone: string;
  email: string;
  address: string;
  currency: string;
  opening_hours: OpeningHours;
  social_links: SocialLinks;
  default_tax_label: string;
  default_tax_rate: number;
  tax_registration_no: string;
  created_at: string;
  updated_at: string;
}

export interface WebsiteSettings {
  id: string;
  business_id: string;
  headline: string;
  description: string;
  cta_label: string;
  hero_image_url: string;
  gallery_urls: string[];
  contact_email: string;
  contact_phone: string;
  contact_address: string;
  subdomain: string;
  is_published: boolean;
  enable_booking: boolean;
  enable_enquiries: boolean;
  enable_menu_link: boolean;
  custom_domain: string | null;
  domain_verification_token: string;
  domain_status: 'unconfigured' | 'pending_verification' | 'verified' | 'failed';
  domain_last_checked_at: string | null;
  domain_verification_error: string | null;
  seo_title: string;
  seo_description: string;
  created_at: string;
  updated_at: string;
}

export interface MenuCategory {
  id: string;
  business_id: string;
  name: string;
  description: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface MenuItem {
  id: string;
  business_id: string;
  category_id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  is_available: boolean;
  is_vegetarian: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Customer {
  id: string;
  business_id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  notes: string;
  tags: string[];
  created_at: string;
  updated_at: string;
}

export type BookingStatus = 'Pending' | 'Confirmed' | 'Cancelled' | 'Completed';

export interface Booking {
  id: string;
  business_id: string;
  customer_id: string | null;
  customer_name: string;
  phone: string;
  email: string;
  service_name: string;
  booking_date: string;
  booking_time: string;
  notes: string;
  status: BookingStatus;
  created_at: string;
  updated_at: string;
}

export type EnquiryStatus = 'New' | 'Contacted' | 'Resolved' | 'Archived';

export interface Enquiry {
  id: string;
  business_id: string;
  customer_name: string;
  email: string;
  phone: string;
  message: string;
  status: EnquiryStatus;
  created_at: string;
  updated_at: string;
}

export type InvoiceStatus = 'Draft' | 'Unpaid' | 'Paid' | 'Overdue' | 'Cancelled';

export interface InvoiceItem {
  id?: string;
  invoice_id?: string;
  description: string;
  quantity: number;
  unit_price: number;
  line_total: number;
  sort_order?: number;
}

export interface Invoice {
  id: string;
  business_id: string;
  customer_id: string | null;
  invoice_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  customer_address: string;
  currency: string;
  subtotal: number;
  discount_amount: number;
  tax_label: string;
  tax_rate: number;
  tax_amount: number;
  total_amount: number;
  status: InvoiceStatus;
  invoice_date: string;
  due_date: string;
  notes: string;
  created_at: string;
  updated_at: string;
  invoice_items?: InvoiceItem[];
}

export type AnalyticsEventType =
  | 'website_visit'
  | 'menu_view'
  | 'booking_request'
  | 'enquiry_submitted'
  | 'qr_download';

export interface AnalyticsEvent {
  id: string;
  business_id: string;
  event_type: AnalyticsEventType;
  path: string;
  referrer: string;
  metadata: Record<string, unknown>;
  created_at: string;
}
