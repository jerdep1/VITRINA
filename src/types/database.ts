export type LayoutMode = "grid" | "list";
export type CurrencyDisplay = "usd" | "bs" | "both";
export type StorePlan = "free" | "pro";
export type HeaderStyle = "clean" | "tinted" | "gradient";
export type CardStyle = "rounded" | "minimal" | "pill";
export type RateSource = "bcv_usd" | "bcv_eur" | "usdt";
export type ProductAttributes = Record<string, string | number | boolean>;

export interface PagoMovilConfig {
  enabled: boolean;
  bank: string;
  id_number: string;
  phone: string;
}

export interface ZelleConfig {
  enabled: boolean;
  contact: string;
  holder_name: string;
}

export interface BinancePayConfig {
  enabled: boolean;
  pay_id: string;
}

export interface CashUsdConfig {
  enabled: boolean;
  note: string;
}

export interface StorePaymentMethods {
  pago_movil?: PagoMovilConfig;
  zelle?: ZelleConfig;
  binance?: BinancePayConfig;
  cash_usd?: CashUsdConfig;
}

export interface Store {
  id: string;
  owner_id: string;
  slug: string;
  name: string;
  category: string;
  logo_url: string | null;
  primary_color: string;
  whatsapp_number: string;
  layout_mode: LayoutMode;
  currency_display: CurrencyDisplay;
  header_style: HeaderStyle;
  card_style: CardStyle;
  banner_text: string | null;
  plan: StorePlan;
  hide_branding: boolean;
  rate_source: RateSource;
  show_rate_badge: boolean;
  fx_discount_percent: number;
  bcv_override_rate: number | null;
  bcv_override_active: boolean;
  payment_methods?: StorePaymentMethods | null;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  store_id: string;
  name: string;
  description: string | null;
  price_usd: number;
  wholesale_price_usd: number | null;
  wholesale_min_qty: number | null;
  category: string;
  sku: string | null;
  image_url: string | null;
  is_available: boolean;
  attributes: ProductAttributes;
  created_at: string;
  updated_at: string;
}

export interface ExchangeRate {
  id: string;
  source: string;
  rate: number;
  effective_date: string;
  fetched_at: string;
}
