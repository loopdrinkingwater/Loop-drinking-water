export interface Product {
  id: string;
  slug: string;
  name: string;
  size_label: string;
  volume_ml: number;
  short_description: string;
  description: string;
  packaging_info: string;
  price_bdt: number | null;
  price_display: string;
  is_available: boolean;
  is_featured: boolean;
  image_url: string;
  sort_order: number;
}

export interface OrderItem {
  product_id: string;
  product_name: string;
  size_label: string;
  quantity: number;
  unit_price_bdt: number | null;
}

export type OrderStatus =
  | 'new'
  | 'reviewing'
  | 'confirmed'
  | 'dispatched'
  | 'completed'
  | 'cancelled';

export type DeliveryStatus = 'pending' | 'scheduled' | 'in_transit' | 'delivered';

export interface OrderRecord {
  id: string;
  reference_code: string;
  customer_name: string;
  company_name?: string;
  email: string;
  phone: string;
  delivery_address: string;
  delivery_city: string;
  items: OrderItem[];
  total_cases: number;
  estimated_total_bdt: number | null;
  notes?: string;
  status: OrderStatus;
  delivery_status: DeliveryStatus;
  internal_notes: string;
  created_at: string;
  updated_at: string;
}

export type CustomLabelStatus =
  | 'new'
  | 'design_review'
  | 'quoted'
  | 'approved'
  | 'in_production'
  | 'completed'
  | 'cancelled';

export interface CustomLabelRequest {
  id: string;
  reference_code: string;
  customer_name: string;
  business_name: string;
  email: string;
  phone: string;
  bottle_size: string;
  quantity: number;
  event_or_business_type: string;
  delivery_location: string;
  required_delivery_date: string;
  logo_file_url?: string;
  logo_file_name?: string;
  label_design_url?: string;
  label_design_name?: string;
  additional_instructions: string;
  status: CustomLabelStatus;
  internal_notes: string;
  created_at: string;
  updated_at: string;
}

export type BulkInquiryStatus =
  | 'new'
  | 'contacted'
  | 'quoted'
  | 'confirmed'
  | 'completed'
  | 'archived';

export interface BulkInquiry {
  id: string;
  reference_code: string;
  contact_name: string;
  organization_name: string;
  email: string;
  phone: string;
  product_selection: string;
  quantity: number;
  delivery_location: string;
  preferred_delivery_date: string;
  special_instructions: string;
  status: BulkInquiryStatus;
  internal_notes: string;
  created_at: string;
  updated_at: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  company?: string;
  email: string;
  phone: string;
  inquiry_type: string;
  message: string;
  status: 'unread' | 'replied' | 'archived';
  created_at: string;
}

export interface CustomerRecord {
  id: string;
  name: string;
  company_name?: string;
  email?: string;
  phone: string;
  address?: string;
  city?: string;
  notes?: string;
  created_at: string;
}

export interface NewsArticle {
  id: string;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  content: string;
  image_url: string;
  published_at: string;
  is_published: boolean;
}

export interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
  sort_order: number;
}

export interface GalleryItem {
  id: string;
  title: string;
  media_type: 'photo' | 'video';
  media_url: string;
  caption: string;
  sort_order: number;
}

export interface CertificateItem {
  id: string;
  title: string;
  issuing_body: string;
  status_label: string;
  file_url: string | null;
  notes: string;
  updated_at: string;
}

export interface DemoTestimonial {
  id: string;
  quote: string;
  author_name: string;
  role: string;
  organization: string;
}

export interface TitleDescItem {
  id: string;
  title: string;
  description: string;
}

export interface QualityStepItem {
  id: string;
  step: string;
  description: string;
}

export type SolutionIconKey =
  | 'building'
  | 'coffee'
  | 'hotel'
  | 'heart'
  | 'presentation'
  | 'graduation'
  | 'calendar'
  | 'store';

export interface BusinessSolutionItem {
  id: string;
  icon_key: SolutionIconKey;
  title: string;
  description: string;
  action_label: string;
  action_to: string;
}

export interface CustomLabelStepItem {
  id: string;
  num: string;
  title: string;
  description: string;
}

export interface NavLinkItem {
  id: string;
  label: string;
  to: string;
  is_visible: boolean;
  children?: NavLinkItem[];
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  bio?: string;
  photo_url?: string;
  is_active: boolean;
  facebook_url?: string;
  facebook_active?: boolean;
  whatsapp_number?: string;
  whatsapp_active?: boolean;
  instagram_url?: string;
  instagram_active?: boolean;
  linkedin_url?: string;
  linkedin_active?: boolean;
}

export type SocialPlatform =
  | 'facebook'
  | 'whatsapp'
  | 'instagram'
  | 'linkedin'
  | 'youtube';

export interface NavbarSocialItem {
  id: string;
  platform: SocialPlatform;
  url: string;
  is_active: boolean;
}

export interface SiteSettings {
  brand_name: string;
  tagline: string;
  logo_url: string;
  footer_logo_url?: string;
  nav_items?: NavLinkItem[];
  more_nav_items?: NavLinkItem[];
  navbar_more_label?: string;
  navbar_cta_label?: string;
  navbar_cta_visible?: boolean;
  navbar_socials?: NavbarSocialItem[];
  team_hero_title?: string;
  team_hero_subtitle?: string;
  team_members?: TeamMember[];
  hero_headline: string;
  hero_subheadline: string;
  hero_image_url: string;
  why_choose_title: string;
  why_choose_subtitle: string;
  why_choose_points: TitleDescItem[];
  quality_preview_image: string;
  quality_preview_title: string;
  quality_preview_desc: string;
  custom_promo_title: string;
  custom_promo_desc: string;
  custom_promo_image: string;
  custom_promo_highlights: TitleDescItem[];
  bulk_cta_title: string;
  bulk_cta_desc: string;
  brand_story_summary: string;
  about_story_full: string;
  about_partnership_title: string;
  about_partnership_text: string;
  about_image_url: string;
  about_vision: string;
  about_mission: string;
  about_commitments: TitleDescItem[];
  quality_hero_title: string;
  quality_hero_subtitle: string;
  quality_facility_image: string;
  quality_process_title: string;
  quality_process_desc: string;
  quality_steps: QualityStepItem[];
  quality_certificate_ids?: string[];
  solutions_hero_title: string;
  solutions_hero_subtitle: string;
  business_solutions: BusinessSolutionItem[];
  solutions_cta_title: string;
  solutions_cta_desc: string;
  custom_label_hero_title: string;
  custom_label_hero_subtitle: string;
  custom_label_hero_image: string;
  custom_label_steps: CustomLabelStepItem[];
  custom_label_event_types: string[];
  bulk_hero_title: string;
  bulk_hero_subtitle: string;
  bulk_sidebar_title: string;
  bulk_sidebar_desc: string;
  bulk_sidebar_bullets: string[];
  contact_phone: string;
  contact_email: string;
  office_address: string;
  whatsapp_number: string;
  map_embed_note: string;
  map_embed_url: string;
  contact_inquiry_options: string[];
  facebook_url: string;
  instagram_url: string;
  linkedin_url: string;
  seo_title: string;
  seo_description: string;
  testimonials: DemoTestimonial[];
  privacy_policy_text: string;
  terms_text: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  created_at: string;
}

export interface ActivityItem {
  id: string;
  type: 'order' | 'custom_label' | 'bulk' | 'contact' | 'subscriber';
  title: string;
  preview?: string;
  reference: string;
  timestamp: string;
  status: string;
}
