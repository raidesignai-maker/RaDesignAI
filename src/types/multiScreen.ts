import { GeneratedWebsite, SiteTheme } from './index';

export type DesignStyleOption =
  | 'Modern'
  | 'Minimal'
  | 'Premium'
  | 'Corporate'
  | 'Creative'
  | 'Glassmorphism';

export type ColorThemeOption = 'Brand colors' | 'Light' | 'Dark' | 'Custom';

export type LayoutOption = 'Sidebar' | 'Top Navigation' | 'Dashboard' | 'Full-width';

export type ScreenTypeOption = 'Website' | 'Web App' | 'Admin Portal' | 'Mobile App';

export type ResponsiveTargetOption = 'Desktop' | 'Tablet' | 'Mobile' | 'All Devices';

export type DensityOption = 'Compact' | 'Comfortable' | 'Spacious';

export interface DesignConfig {
  prompt: string;
  screenCount: number;
  designStyle: DesignStyleOption;
  colorTheme: ColorThemeOption;
  customPrimaryColor: string;
  customAccentColor: string;
  layout: LayoutOption;
  screenType: ScreenTypeOption;
  responsiveTarget: ResponsiveTargetOption;
  headingFont: SiteTheme['headingFont'];
  bodyFont: SiteTheme['bodyFont'];
  borderRadius: SiteTheme['borderRadius'];
  density: DensityOption;
  autoRecommended: boolean;
}

export interface DesignSystemSpec {
  id: string;
  name: string;
  style: DesignStyleOption;
  layout: LayoutOption;
  screenType: ScreenTypeOption;
  responsiveTarget: ResponsiveTargetOption;
  density: DensityOption;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    surface: string;
    text: string;
  };
  typography: {
    headingFont: SiteTheme['headingFont'];
    bodyFont: SiteTheme['bodyFont'];
    baseScale: 'compact' | 'standard' | 'editorial';
  };
  spacing: {
    density: DensityOption;
    sectionPaddingPx: number;
    gridGapPx: number;
  };
  buttons: {
    variant: 'solid' | 'outline' | 'soft';
    borderRadius: SiteTheme['borderRadius'];
  };
  cards: {
    elevation: 'flat' | 'subtle' | 'glass';
    borderStyle: 'hairline' | 'none' | 'accent';
  };
  formFields: {
    style: 'outlined' | 'filled';
    radius: SiteTheme['borderRadius'];
  };
  navigation: {
    pattern: LayoutOption;
    stickyHeader: boolean;
  };
  components: string[];
  responsiveRules: {
    target: ResponsiveTargetOption;
    desktopMaxWidth: string;
    tabletBreakpoint: string;
    mobileBreakpoint: string;
    stackNavigationOnMobile: boolean;
  };
}

export interface ScreenConnection {
  id: string;
  fromScreenId: string;
  triggerLabel: string;
  toScreenId: string;
  triggerType: 'button' | 'nav' | 'card' | 'form';
}

export interface MultiScreenItem {
  id: string;
  name: string;
  role: string;
  group: string;
  order: number;
  position: { x: number; y: number };
  screenType: ScreenTypeOption;
  layout: LayoutOption;
  website: GeneratedWebsite;
  notes?: string;
}

export interface DesignVariation {
  id: string;
  label: string;
  name: string;
  rationale: string;
  style: DesignStyleOption;
  designSystem: DesignSystemSpec;
  previewWebsite: GeneratedWebsite;
}

export interface MultiScreenProject {
  id: string;
  name: string;
  prompt: string;
  config: DesignConfig;
  designSystem: DesignSystemSpec;
  screens: MultiScreenItem[];
  connections: ScreenConnection[];
  entryScreenId: string;
  variations: DesignVariation[];
  selectedVariationId: string | null;
  updatedAt: string;
}
