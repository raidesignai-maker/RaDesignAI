export type PageId =
  | 'landing'
  | 'login'
  | 'signup'
  | 'dashboard'
  | 'workspace'
  | 'preview'
  | 'projects'
  | 'templates'
  | 'components'
  | 'modules'
  | 'history'
  | 'credits'
  | 'settings'
  | 'profile'
  | 'docs'
  | 'pricing'
  | 'checkout'
  | 'payment-success'
  | 'payment-failure'
  | 'billing'
  | 'multi-screen';

export type AccentColorKey = 'blue' | 'red' | 'yellow' | 'green';

export type ViewportMode = 'desktop' | 'tablet' | 'mobile';

export type SectionType =
  | 'hero'
  | 'features'
  | 'metrics'
  | 'cards'
  | 'pricing'
  | 'form'
  | 'testimonials'
  | 'cta';

export type SectionLayout = 'grid' | 'split' | 'centered' | 'list';

export type SpacingScale = 'compact' | 'comfortable' | 'relaxed';

export type FontChoice = 'Plus Jakarta Sans' | 'DM Sans' | 'Manrope' | 'Fraunces' | 'JetBrains Mono';

export type AIProviderId =
  | 'gemini'
  | 'openai'
  | 'deepseek'
  | 'anthropic'
  | 'groq'
  | 'openrouter'
  | 'mistral'
  | 'qwen';

export type AITaskCategory =
  | 'full-site'
  | 'dashboard-data'
  | 'copywriting'
  | 'theme-refinement'
  | 'section-edit';

export interface AIProviderInfo {
  id: AIProviderId;
  name: string;
  configured: boolean;
  defaultModel: string;
  models: string[];
  strengths: string;
  tierNote?: string;
  statusLabel: string;
}

export interface AIRouterConfig {
  routingMode: 'auto' | 'manual';
  preferredProvider: AIProviderId;
  selectedModels: Record<AIProviderId, string>;
  maxRetries: number;
  fallbackToDemoOnRateLimit: boolean;
}

export interface NavLinkItem {
  id: string;
  label: string;
  href: string;
}

export interface SiteButton {
  id: string;
  label: string;
  href: string;
  variant: 'primary' | 'secondary';
}

export interface SectionCardItem {
  id: string;
  title: string;
  subtitle?: string;
  description: string;
  metric?: string;
  price?: string;
  tag?: string;
  imageUrl?: string;
  ctaLabel?: string;
}

export interface FormFieldItem {
  id: string;
  label: string;
  type: 'text' | 'email' | 'textarea' | 'select';
  placeholder: string;
  required?: boolean;
  options?: string[];
}

export interface SiteSection {
  id: string;
  type: SectionType;
  layout: SectionLayout;
  title: string;
  subtitle: string;
  body?: string;
  badgeText?: string;
  imageUrl?: string;
  buttons: SiteButton[];
  items: SectionCardItem[];
  formFields?: FormFieldItem[];
  backgroundColor?: string;
  textColor?: string;
}

export interface SiteTheme {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  surfaceColor: string;
  textColor: string;
  headingFont: FontChoice;
  bodyFont: FontChoice;
  spacing: SpacingScale;
  borderRadius: 'sharp' | 'rounded' | 'soft';
}

export interface FooterColumn {
  title: string;
  links: { label: string; href: string }[];
}

export interface GeneratedWebsite {
  id: string;
  brandName: string;
  tagline: string;
  category: string;
  theme: SiteTheme;
  navigation: NavLinkItem[];
  headerCta: SiteButton;
  sections: SiteSection[];
  footer: {
    copyright: string;
    description: string;
    columns: FooterColumn[];
  };
}

export interface UploadedFile {
  id: string;
  name: string;
  size: number;
  mimeType: string;
  extension: string;
  dataUrl?: string;
  textPreview?: string;
  uploadedAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  moduleUsed?: string;
  providerUsed?: string;
  modelUsed?: string;
  modeUsed?: 'ai' | 'demo';
  attachmentNames?: string[];
}

export interface ProjectRecord {
  id: string;
  name: string;
  description: string;
  category: string;
  prompt: string;
  website: GeneratedWebsite;
  messages: ChatMessage[];
  files: UploadedFile[];
  createdAt: string;
  updatedAt: string;
  isStarred?: boolean;
  publishedSlug?: string;
}

export type TemplateCategory =
  | 'Business'
  | 'Portfolio'
  | 'E-commerce'
  | 'Education'
  | 'SaaS'
  | 'Dashboard'
  | 'Restaurant'
  | 'Real Estate'
  | 'Blog'
  | 'Travel'
  | 'Healthcare'
  | 'Agency'
  | 'Personal Website'
  | 'Landing Page'
  | 'Admin Portal';

export interface TemplateItem {
  id: string;
  name: string;
  category: TemplateCategory;
  description: string;
  thumbnailImage?: string;
  accentHex: string;
  website: GeneratedWebsite;
}

export interface AIModuleItem {
  id: string;
  title: string;
  shortTitle: string;
  category: string;
  description: string;
  iconName: string;
  accentColor: AccentColorKey;
  starterPrompt: string;
  systemFocus: string;
  taskCategory: AITaskCategory;
}

export interface ComponentSnippet {
  id: string;
  name: string;
  category: string;
  description: string;
  section: SiteSection;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  company: string;
  bio: string;
  avatarUrl: string;
  isAuthenticated: boolean;
  authMode: 'demo' | 'google';
  joinedAt: string;
}

export interface AppSettings {
  themeMode: 'light' | 'dark';
  accentColor: AccentColorKey;
  language: 'English' | 'Spanish' | 'French' | 'German' | 'Japanese';
  defaultGenerationMode: 'auto' | 'demo';
  autoSaveWorkspace: boolean;
  showCodeLineNumbers: boolean;
  notifyOnGeneration: boolean;
  notifyOnExport: boolean;
}

export interface CreditLogItem {
  id: string;
  action: string;
  projectName: string;
  creditsUsed: number;
  provider?: string;
  mode: 'ai' | 'demo';
  timestamp: string;
}

export interface HistoryEvent {
  id: string;
  projectId: string;
  projectName: string;
  actionType: 'generated' | 'edited' | 'template' | 'exported' | 'saved';
  summary: string;
  timestamp: string;
  snapshotWebsite?: GeneratedWebsite;
}

export interface ToastItem {
  id: string;
  title: string;
  message?: string;
  type: 'success' | 'error' | 'info' | 'warning';
}

export type PlanTierId = 'starter' | 'pro' | 'agency';

export interface CatalogItem {
  id: string;
  kind: 'subscription' | 'credits';
  name: string;
  subtitle: string;
  priceInr: number;
  priceDisplay: string;
  billingCycle: 'monthly' | 'one-time';
  creditsIncluded: number;
  planTier?: PlanTierId;
  features: string[];
  highlighted?: boolean;
}

export interface SubscriptionState {
  planId: PlanTierId;
  planName: string;
  status: 'active' | 'cancelled' | 'demo';
  monthlyAllowance: number;
  renewsAt: string;
}

export interface PaymentRecord {
  id: string;
  orderId: string;
  paymentId: string;
  invoiceNumber: string;
  itemId: string;
  description: string;
  amountInr: number;
  amountDisplay: string;
  gateway: 'razorpay_test' | 'demo';
  status: 'paid' | 'failed';
  signatureVerified: boolean;
  failureReason?: string;
  timestamp: string;
}
