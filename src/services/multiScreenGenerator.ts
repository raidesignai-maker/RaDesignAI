import { GeneratedWebsite, SiteSection, SiteTheme } from '../types';
import {
  ColorThemeOption,
  DensityOption,
  DesignConfig,
  DesignStyleOption,
  DesignSystemSpec,
  DesignVariation,
  LayoutOption,
  MultiScreenItem,
  MultiScreenProject,
  ScreenConnection,
  ScreenTypeOption,
} from '../types/multiScreen';

export const DEFAULT_DESIGN_CONFIG: DesignConfig = {
  prompt: 'Create a complete modern school management portal.',
  screenCount: 10,
  designStyle: 'Modern',
  colorTheme: 'Brand colors',
  customPrimaryColor: '#0F3D6E',
  customAccentColor: '#D99B06',
  layout: 'Sidebar',
  screenType: 'Admin Portal',
  responsiveTarget: 'All Devices',
  headingFont: 'Plus Jakarta Sans',
  bodyFont: 'DM Sans',
  borderRadius: 'rounded',
  density: 'Comfortable',
  autoRecommended: true,
};

const BRAND_IMAGE_MAP: Record<string, string> = {
  business: '/src/assets/images/template_business_portal_1795770790958.jpg',
  ecommerce: '/src/assets/images/template_ecommerce_store_1795770789969.jpg',
  restaurant: '/src/assets/images/template_restaurant_dining_1795770790127.jpg',
  studio: '/src/assets/images/hero_studio_showcase_1795770790537.jpg',
};

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') || 'screen';
}

function inferBrandName(prompt: string): { brandName: string; domainKey: 'school' | 'saas' | 'ecommerce' | 'railway' | 'healthcare' | 'generic' } {
  const lower = prompt.toLowerCase();
  if (lower.includes('school') || lower.includes('student') || lower.includes('campus') || lower.includes('academy') || lower.includes('university')) {
    return { brandName: 'Oakridge Academy Portal', domainKey: 'school' };
  }
  if (lower.includes('railway') || lower.includes('metro') || lower.includes('transit') || lower.includes('train')) {
    return { brandName: 'MetroLine Operations', domainKey: 'railway' };
  }
  if (lower.includes('shop') || lower.includes('store') || lower.includes('commerce') || lower.includes('retail')) {
    return { brandName: 'Vesper Commerce', domainKey: 'ecommerce' };
  }
  if (lower.includes('clinic') || lower.includes('health') || lower.includes('hospital') || lower.includes('medical')) {
    return { brandName: 'HarborCare Health', domainKey: 'healthcare' };
  }
  if (lower.includes('saas') || lower.includes('analytics') || lower.includes('crm') || lower.includes('dashboard')) {
    return { brandName: 'PulseGrid Cloud', domainKey: 'saas' };
  }
  const cleanWords = prompt
    .replace(/create|build|design|make|complete|modern|a|an|the|for|with|and|portal|website|app/gi, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1));
  return {
    brandName: cleanWords.length > 0 ? `${cleanWords.join(' ')} Studio` : 'Meridian Web Suite',
    domainKey: 'generic',
  };
}

export function recommendDesignConfig(prompt: string, currentCount: number): DesignConfig {
  const lower = prompt.toLowerCase();
  let designStyle: DesignStyleOption = 'Modern';
  let colorTheme: ColorThemeOption = 'Brand colors';
  let layout: LayoutOption = 'Top Navigation';
  let screenType: ScreenTypeOption = 'Website';
  let density: DensityOption = 'Comfortable';
  let headingFont: SiteTheme['headingFont'] = 'Plus Jakarta Sans';
  let borderRadius: SiteTheme['borderRadius'] = 'rounded';

  if (lower.includes('school') || lower.includes('portal') || lower.includes('admin') || lower.includes('management')) {
    designStyle = 'Corporate';
    layout = 'Sidebar';
    screenType = 'Admin Portal';
    density = 'Comfortable';
  } else if (lower.includes('saas') || lower.includes('analytics') || lower.includes('dashboard')) {
    designStyle = 'Modern';
    layout = 'Dashboard';
    screenType = 'Web App';
    density = 'Compact';
  } else if (lower.includes('mobile') || lower.includes('ios') || lower.includes('android')) {
    designStyle = 'Creative';
    layout = 'Full-width';
    screenType = 'Mobile App';
    borderRadius = 'soft';
  } else if (lower.includes('luxury') || lower.includes('premium') || lower.includes('studio')) {
    designStyle = 'Premium';
    headingFont = 'Fraunces';
    density = 'Spacious';
  } else if (lower.includes('glass') || lower.includes('ai')) {
    designStyle = 'Glassmorphism';
    colorTheme = 'Dark';
  }

  return {
    prompt,
    screenCount: currentCount,
    designStyle,
    colorTheme,
    customPrimaryColor: '#0F3D6E',
    customAccentColor: '#D99B06',
    layout,
    screenType,
    responsiveTarget: screenType === 'Mobile App' ? 'Mobile' : 'All Devices',
    headingFont,
    bodyFont: 'DM Sans',
    borderRadius,
    density,
    autoRecommended: true,
  };
}

export function buildDesignSystemFromConfig(
  config: DesignConfig,
  override?: {
    name?: string;
    style?: DesignStyleOption;
    primary?: string;
    secondary?: string;
    accent?: string;
    background?: string;
    surface?: string;
    text?: string;
    headingFont?: SiteTheme['headingFont'];
    bodyFont?: SiteTheme['bodyFont'];
    borderRadius?: SiteTheme['borderRadius'];
    layout?: LayoutOption;
  }
): DesignSystemSpec {
  const style = override?.style || config.designStyle;

  let colors = {
    primary: '#0F3D6E',
    secondary: '#C82333',
    accent: '#D99B06',
    background: '#FFFFFF',
    surface: '#F8FAFC',
    text: '#0F172A',
  };

  if (config.colorTheme === 'Dark' || style === 'Glassmorphism') {
    colors = {
      primary: '#2563EB',
      secondary: '#15803D',
      accent: '#D99B06',
      background: '#0B1120',
      surface: '#111827',
      text: '#F8FAFC',
    };
  } else if (config.colorTheme === 'Light') {
    colors = {
      primary: '#1E293B',
      secondary: '#0F3D6E',
      accent: '#15803D',
      background: '#FFFFFF',
      surface: '#F1F5F9',
      text: '#0F172A',
    };
  } else if (config.colorTheme === 'Custom') {
    colors = {
      primary: config.customPrimaryColor || '#0F3D6E',
      secondary: '#1E293B',
      accent: config.customAccentColor || '#D99B06',
      background: '#FFFFFF',
      surface: '#F8FAFC',
      text: '#0F172A',
    };
  }

  if (override) {
    colors = {
      primary: override.primary || colors.primary,
      secondary: override.secondary || colors.secondary,
      accent: override.accent || colors.accent,
      background: override.background || colors.background,
      surface: override.surface || colors.surface,
      text: override.text || colors.text,
    };
  }

  const paddingMap: Record<DensityOption, number> = {
    Compact: 44,
    Comfortable: 68,
    Spacious: 92,
  };

  const gapMap: Record<DensityOption, number> = {
    Compact: 14,
    Comfortable: 22,
    Spacious: 32,
  };

  return {
    id: `ds-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    name: override?.name || `${style} Design System`,
    style,
    layout: override?.layout || config.layout,
    screenType: config.screenType,
    responsiveTarget: config.responsiveTarget,
    density: config.density,
    colors,
    typography: {
      headingFont: override?.headingFont || config.headingFont,
      bodyFont: override?.bodyFont || config.bodyFont,
      baseScale:
        config.density === 'Compact'
          ? 'compact'
          : style === 'Premium'
          ? 'editorial'
          : 'standard',
    },
    spacing: {
      density: config.density,
      sectionPaddingPx: paddingMap[config.density],
      gridGapPx: gapMap[config.density],
    },
    buttons: {
      variant: style === 'Minimal' ? 'outline' : style === 'Glassmorphism' ? 'soft' : 'solid',
      borderRadius: override?.borderRadius || config.borderRadius,
    },
    cards: {
      elevation: style === 'Glassmorphism' ? 'glass' : style === 'Premium' ? 'subtle' : 'flat',
      borderStyle: style === 'Minimal' ? 'none' : 'hairline',
    },
    formFields: {
      style: style === 'Minimal' ? 'filled' : 'outlined',
      radius: override?.borderRadius || config.borderRadius,
    },
    navigation: {
      pattern: override?.layout || config.layout,
      stickyHeader: true,
    },
    components: [
      'Global Navigation Header / Sidebar',
      'Hero & Action Banner',
      'KPI Metric Strip',
      'Structured Data Card Grid',
      'Interactive Form & Auth Panel',
      'Multi-Column Footer',
    ],
    responsiveRules: {
      target: config.responsiveTarget,
      desktopMaxWidth: '1200px',
      tabletBreakpoint: '768px',
      mobileBreakpoint: '420px',
      stackNavigationOnMobile: true,
    },
  };
}

export function applyDesignSystemToWebsite(
  website: GeneratedWebsite,
  ds: DesignSystemSpec
): GeneratedWebsite {
  const spacing: SiteTheme['spacing'] =
    ds.density === 'Compact' ? 'compact' : ds.density === 'Spacious' ? 'relaxed' : 'comfortable';

  return {
    ...website,
    theme: {
      ...website.theme,
      primaryColor: ds.colors.primary,
      secondaryColor: ds.colors.secondary,
      accentColor: ds.colors.accent,
      backgroundColor: ds.colors.background,
      surfaceColor: ds.colors.surface,
      textColor: ds.colors.text,
      headingFont: ds.typography.headingFont,
      bodyFont: ds.typography.bodyFont,
      spacing,
      borderRadius: ds.buttons.borderRadius,
    },
  };
}

interface ScreenBlueprint {
  name: string;
  role: string;
  group: string;
  sections: SiteSection[];
  ctaLabel: string;
}

function getDomainBlueprints(
  domainKey: ReturnType<typeof inferBrandName>['domainKey'],
  brandName: string,
  prompt: string
): ScreenBlueprint[] {
  if (domainKey === 'school') {
    return [
      {
        name: 'Landing Page',
        role: 'landing',
        group: 'Public',
        ctaLabel: 'Portal Login',
        sections: [
          {
            id: 'hero-school',
            type: 'hero',
            layout: 'split',
            badgeText: 'Unified Campus Platform',
            title: `${brandName} — Connected Learning & Administration`,
            subtitle:
              'Streamline admissions, classroom attendance, faculty schedules, and family fee billing in one unified web portal.',
            imageUrl: BRAND_IMAGE_MAP.business,
            buttons: [
              { id: 'b-login', label: 'Sign In to Portal', href: '#login', variant: 'primary' },
              { id: 'b-signup', label: 'Register School', href: '#signup', variant: 'secondary' },
            ],
            items: [],
          },
          {
            id: 'metrics-school',
            type: 'metrics',
            layout: 'grid',
            title: 'Campus Adoption Metrics',
            subtitle: 'Trusted by academic coordinators, instructors, and families.',
            buttons: [],
            items: [
              { id: 'm1', title: 'Active Students', metric: '2,480', description: 'Enrolled across K-12 cohorts' },
              { id: 'm2', title: 'Attendance Rate', metric: '96.4%', description: 'Daily verified homeroom check-ins' },
              { id: 'm3', title: 'Faculty Staff', metric: '142', description: 'Teachers & academic advisors' },
            ],
          },
          {
            id: 'features-school',
            type: 'features',
            layout: 'grid',
            title: 'Core Campus Modules',
            subtitle: 'Purpose-built workflows for modern school administration.',
            buttons: [],
            items: [
              { id: 'f1', title: 'Student Directory', description: 'Enrollment profiles, guardian contacts, and academic transcripts.', tag: 'Records' },
              { id: 'f2', title: 'Daily Attendance', description: 'Real-time classroom roll call with automated absence alerts.', tag: 'Tracking' },
              { id: 'f3', title: 'Tuition & Fees', description: 'Structured term invoicing, scholarship credits, and receipts.', tag: 'Finance' },
            ],
          },
        ],
      },
      {
        name: 'Login',
        role: 'auth',
        group: 'Authentication',
        ctaLabel: 'Create Account',
        sections: [
          {
            id: 'login-form',
            type: 'form',
            layout: 'split',
            title: `Sign In to ${brandName}`,
            subtitle: 'Access your administrator, faculty, or parent portal using your institutional credentials.',
            buttons: [{ id: 'btn-signin', label: 'Sign In to Dashboard', href: '#dashboard', variant: 'primary' }],
            items: [],
            formFields: [
              { id: 'email', label: 'Institutional Email', type: 'email', placeholder: 'principal@oakridge.edu', required: true },
              { id: 'password', label: 'Password', type: 'text', placeholder: 'Enter password', required: true },
            ],
          },
        ],
      },
      {
        name: 'Signup',
        role: 'auth',
        group: 'Authentication',
        ctaLabel: 'Sign In',
        sections: [
          {
            id: 'signup-form',
            type: 'form',
            layout: 'split',
            title: 'Register Institutional Account',
            subtitle: 'Onboard your school campus and invite faculty coordinators in minutes.',
            buttons: [{ id: 'btn-register', label: 'Create Portal Account', href: '#dashboard', variant: 'primary' }],
            items: [],
            formFields: [
              { id: 'fullname', label: 'Full Name', type: 'text', placeholder: 'Dr. Kavita Rao', required: true },
              { id: 'schoolname', label: 'School / Institution Name', type: 'text', placeholder: 'Oakridge Academy', required: true },
              { id: 'email', label: 'Admin Email', type: 'email', placeholder: 'admin@oakridge.edu', required: true },
            ],
          },
        ],
      },
      {
        name: 'Dashboard',
        role: 'dashboard',
        group: 'Core Portal',
        ctaLabel: 'View Reports',
        sections: [
          {
            id: 'dash-kpis',
            type: 'metrics',
            layout: 'grid',
            title: 'Executive Campus Overview',
            subtitle: 'Live term metrics across enrollment, attendance, and fee collection.',
            buttons: [
              { id: 'd1', label: 'Manage Students', href: '#student-management', variant: 'primary' },
              { id: 'd2', label: 'Record Attendance', href: '#attendance', variant: 'secondary' },
            ],
            items: [
              { id: 'k1', title: 'Total Enrollment', metric: '2,480', description: '+4.2% vs last academic year' },
              { id: 'k2', title: 'Present Today', metric: '2,391', description: '96.4% verified attendance' },
              { id: 'k3', title: 'Fee Collection', metric: '91.8%', description: 'Term 2 invoices settled' },
            ],
          },
          {
            id: 'dash-actions',
            type: 'cards',
            layout: 'grid',
            title: 'Department Workspaces',
            subtitle: 'Jump directly into daily academic operations.',
            buttons: [],
            items: [
              { id: 'w1', title: 'Student Management', description: 'Review admissions, class rosters, and guardian contacts.', ctaLabel: 'Open Students', tag: 'Directory' },
              { id: 'w2', title: 'Teacher Management', description: 'Coordinate subject schedules and homeroom assignments.', ctaLabel: 'Open Faculty', tag: 'Staff' },
              { id: 'w3', title: 'Fees & Billing', description: 'Audit term balances, waivers, and payment receipts.', ctaLabel: 'Open Fees', tag: 'Finance' },
            ],
          },
        ],
      },
      {
        name: 'Student Management',
        role: 'crud',
        group: 'Core Portal',
        ctaLabel: 'Add Student',
        sections: [
          {
            id: 'students-list',
            type: 'cards',
            layout: 'grid',
            title: 'Student Directory & Rosters',
            subtitle: 'Filter active cohorts, review GPA standings, and manage homeroom placement.',
            buttons: [{ id: 'st-att', label: 'Check Attendance', href: '#attendance', variant: 'primary' }],
            items: [
              { id: 's1', title: 'Aarav Mehta · Grade 10A', subtitle: 'Roll #1042', metric: '98% Att.', description: 'Science & Robotics track · Guardian verified.', tag: 'Active' },
              { id: 's2', title: 'Sofia Alvarez · Grade 9B', subtitle: 'Roll #0918', metric: '95% Att.', description: 'Humanities Honors · Scholarship recipient.', tag: 'Active' },
              { id: 's3', title: 'Liam Chen · Grade 11C', subtitle: 'Roll #1107', metric: '99% Att.', description: 'Mathematics Olympiad cohort · Fees cleared.', tag: 'Active' },
            ],
          },
        ],
      },
      {
        name: 'Teacher Management',
        role: 'crud',
        group: 'Core Portal',
        ctaLabel: 'Assign Class',
        sections: [
          {
            id: 'teachers-list',
            type: 'cards',
            layout: 'grid',
            title: 'Faculty & Department Leads',
            subtitle: 'Manage weekly teaching loads, homeroom assignments, and substitute coverage.',
            buttons: [{ id: 'tc-rep', label: 'Faculty Workload Report', href: '#reports', variant: 'secondary' }],
            items: [
              { id: 't1', title: 'Prof. Hannah Brooks', subtitle: 'Mathematics Dept.', metric: '22 hrs/wk', description: 'Lead advisor for Grade 11 & 12 calculus.', tag: 'Full-Time' },
              { id: 't2', title: 'Mr. David Okafor', subtitle: 'Physics & Lab', metric: '20 hrs/wk', description: 'Lab supervisor and robotics club coordinator.', tag: 'Full-Time' },
              { id: 't3', title: 'Ms. Priya Nair', subtitle: 'Literature & Debate', metric: '18 hrs/wk', description: 'Homeroom mentor for Grade 9A.', tag: 'Full-Time' },
            ],
          },
        ],
      },
      {
        name: 'Attendance',
        role: 'operations',
        group: 'Operations',
        ctaLabel: 'Export Log',
        sections: [
          {
            id: 'att-metrics',
            type: 'metrics',
            layout: 'grid',
            title: 'Daily Attendance Tracker',
            subtitle: 'Section-by-section homeroom check-in summary for today.',
            buttons: [{ id: 'att-rep', label: 'View Term Reports', href: '#reports', variant: 'primary' }],
            items: [
              { id: 'a1', title: 'Grade 9 Cohort', metric: '97.2%', description: '412 present · 12 excused' },
              { id: 'a2', title: 'Grade 10 Cohort', metric: '96.1%', description: '394 present · 16 absent' },
              { id: 'a3', title: 'Grade 11–12 Cohort', metric: '95.8%', description: '740 present · 32 field study' },
            ],
          },
        ],
      },
      {
        name: 'Fees',
        role: 'finance',
        group: 'Operations',
        ctaLabel: 'New Invoice',
        sections: [
          {
            id: 'fees-summary',
            type: 'pricing',
            layout: 'grid',
            title: 'Tuition & Fee Schedules',
            subtitle: 'Standard term fee tiers, transport add-ons, and collection status.',
            buttons: [{ id: 'fee-rep', label: 'Download Finance Report', href: '#reports', variant: 'primary' }],
            items: [
              { id: 'fe1', title: 'Primary Tuition', price: '₹28,500', description: 'Grades 1–5 · Includes lab & library access.', ctaLabel: 'View Ledger' },
              { id: 'fe2', title: 'Secondary Tuition', price: '₹34,000', description: 'Grades 6–10 · STEM labs & exam registration.', ctaLabel: 'View Ledger' },
              { id: 'fe3', title: 'Senior Academy', price: '₹41,500', description: 'Grades 11–12 · AP & college counseling.', ctaLabel: 'View Ledger' },
            ],
          },
        ],
      },
      {
        name: 'Reports',
        role: 'analytics',
        group: 'Administration',
        ctaLabel: 'Download PDF',
        sections: [
          {
            id: 'reports-cards',
            type: 'cards',
            layout: 'grid',
            title: 'Academic & Operational Reports',
            subtitle: 'Export verified compliance summaries, attendance audits, and term gradebooks.',
            buttons: [{ id: 'rep-set', label: 'Configure Report Schedules', href: '#settings', variant: 'secondary' }],
            items: [
              { id: 'r1', title: 'Term 2 Attendance Audit', metric: '96.4%', description: 'Complete daily check-in breakdown by homeroom.', ctaLabel: 'Open Audit' },
              { id: 'r2', title: 'Tuition Reconciliation', metric: '₹4.2Cr', description: 'Cleared online & bank receipts for Q2.', ctaLabel: 'Open Ledger' },
              { id: 'r3', title: 'Cohort Grade Distribution', metric: '3.62 GPA', description: 'Subject-level performance analytics.', ctaLabel: 'Open Analytics' },
            ],
          },
        ],
      },
      {
        name: 'Settings',
        role: 'settings',
        group: 'Administration',
        ctaLabel: 'Save Changes',
        sections: [
          {
            id: 'settings-form',
            type: 'form',
            layout: 'split',
            title: 'Campus Portal Settings',
            subtitle: 'Manage academic year dates, notification rules, and role permissions.',
            buttons: [{ id: 'btn-save-set', label: 'Save Portal Configuration', href: '#dashboard', variant: 'primary' }],
            items: [],
            formFields: [
              { id: 'term', label: 'Active Academic Term', type: 'text', placeholder: '2026–2027 Term 2', required: true },
              { id: 'admin-email', label: 'System Alert Email', type: 'email', placeholder: 'alerts@oakridge.edu', required: true },
              { id: 'notes', label: 'Campus Policy Notice', type: 'textarea', placeholder: 'Enter attendance cutoff window...' },
            ],
          },
        ],
      },
    ];
  }

  // Generic / SaaS / Ecommerce / Railway / Healthcare rich multi-screen blueprints
  const heroImg =
    domainKey === 'ecommerce'
      ? BRAND_IMAGE_MAP.ecommerce
      : domainKey === 'generic'
      ? BRAND_IMAGE_MAP.studio
      : BRAND_IMAGE_MAP.business;

  return [
    {
      name: 'Landing Page',
      role: 'landing',
      group: 'Public',
      ctaLabel: 'Get Started',
      sections: [
        {
          id: 'hero-main',
          type: 'hero',
          layout: 'split',
          badgeText: `${brandName} Platform`,
          title: `${brandName} — Modern Multi-Screen Experience`,
          subtitle: prompt,
          imageUrl: heroImg,
          buttons: [
            { id: 'g1', label: 'Sign In', href: '#login', variant: 'primary' },
            { id: 'g2', label: 'Create Account', href: '#signup', variant: 'secondary' },
          ],
          items: [],
        },
        {
          id: 'feat-main',
          type: 'features',
          layout: 'grid',
          title: 'Key Capabilities',
          subtitle: 'Built for clarity, high conversion, and responsive performance.',
          buttons: [],
          items: [
            { id: 'c1', title: 'Unified Workspace', description: 'Clean workflows tailored to your core operations.', tag: 'Core' },
            { id: 'c2', title: 'Live Analytics', description: 'Track key KPIs with structured real-time reporting.', tag: 'Insights' },
            { id: 'c3', title: 'Role Security', description: 'Granular workspace permissions and account controls.', tag: 'Access' },
          ],
        },
      ],
    },
    {
      name: 'Login',
      role: 'auth',
      group: 'Authentication',
      ctaLabel: 'Sign Up',
      sections: [
        {
          id: 'auth-login',
          type: 'form',
          layout: 'split',
          title: `Sign In to ${brandName}`,
          subtitle: 'Enter your workspace email and password to continue to the dashboard.',
          buttons: [{ id: 'l1', label: 'Continue to Dashboard', href: '#dashboard', variant: 'primary' }],
          items: [],
          formFields: [
            { id: 'email', label: 'Work Email', type: 'email', placeholder: 'team@company.com', required: true },
            { id: 'pass', label: 'Password', type: 'text', placeholder: '••••••••', required: true },
          ],
        },
      ],
    },
    {
      name: 'Signup',
      role: 'auth',
      group: 'Authentication',
      ctaLabel: 'Login',
      sections: [
        {
          id: 'auth-signup',
          type: 'form',
          layout: 'split',
          title: `Create Your ${brandName} Account`,
          subtitle: 'Start organizing workflows and team operations in seconds.',
          buttons: [{ id: 's1', label: 'Launch Workspace', href: '#dashboard', variant: 'primary' }],
          items: [],
          formFields: [
            { id: 'name', label: 'Full Name', type: 'text', placeholder: 'Alex Rivera', required: true },
            { id: 'email', label: 'Email Address', type: 'email', placeholder: 'alex@company.com', required: true },
          ],
        },
      ],
    },
    {
      name: 'Dashboard',
      role: 'dashboard',
      group: 'Core App',
      ctaLabel: 'Open Analytics',
      sections: [
        {
          id: 'dash-overview',
          type: 'metrics',
          layout: 'grid',
          title: 'Workspace Overview',
          subtitle: 'Real-time operational summary and quick navigation.',
          buttons: [
            { id: 'da1', label: 'View Catalog', href: '#catalog-items', variant: 'primary' },
            { id: 'da2', label: 'Open Settings', href: '#settings', variant: 'secondary' },
          ],
          items: [
            { id: 'm1', title: 'Active Users', metric: '14,820', description: '+12.4% month over month' },
            { id: 'm2', title: 'Completion Rate', metric: '94.6%', description: 'Across active workflows' },
            { id: 'm3', title: 'Monthly Volume', metric: '₹8.4L', description: 'Verified processed total' },
          ],
        },
      ],
    },
    {
      name: 'Catalog & Records',
      role: 'crud',
      group: 'Core App',
      ctaLabel: 'Add Record',
      sections: [
        {
          id: 'records-grid',
          type: 'cards',
          layout: 'grid',
          title: 'Managed Items & Directory',
          subtitle: 'Structured overview of active records, orders, or schedules.',
          buttons: [{ id: 'rec1', label: 'View Analytics', href: '#analytics', variant: 'primary' }],
          items: [
            { id: 'r1', title: 'Primary Service Tier', metric: 'Active', description: 'Standard operational workflow with SLA tracking.', ctaLabel: 'Inspect' },
            { id: 'r2', title: 'Enterprise Track', metric: 'Priority', description: 'Dedicated capacity and automated scheduling.', ctaLabel: 'Inspect' },
            { id: 'r3', title: 'Partner Portal Module', metric: 'Verified', description: 'External stakeholder access and reporting.', ctaLabel: 'Inspect' },
          ],
        },
      ],
    },
    {
      name: 'Analytics & Reports',
      role: 'analytics',
      group: 'Core App',
      ctaLabel: 'Export CSV',
      sections: [
        {
          id: 'analytics-kpi',
          type: 'metrics',
          layout: 'grid',
          title: 'Performance Analytics',
          subtitle: 'Track throughput, retention, and monthly growth metrics.',
          buttons: [{ id: 'an1', label: 'Billing & Plans', href: '#billing', variant: 'secondary' }],
          items: [
            { id: 'ak1', title: 'Conversion Lift', metric: '+18.5%', description: 'Improved onboarding flow' },
            { id: 'ak2', title: 'Avg. Response Time', metric: '1.2s', description: 'Global edge delivery' },
            { id: 'ak3', title: 'Customer CSAT', metric: '4.9/5', description: 'Based on 1,240 reviews' },
          ],
        },
      ],
    },
    {
      name: 'Billing & Pricing',
      role: 'finance',
      group: 'Administration',
      ctaLabel: 'Manage Plan',
      sections: [
        {
          id: 'billing-tiers',
          type: 'pricing',
          layout: 'grid',
          title: 'Plans & Invoices',
          subtitle: 'Flexible tiers designed to grow with your organization.',
          buttons: [],
          items: [
            { id: 'p1', title: 'Starter', price: '₹0 / mo', description: 'Core features for small teams.', ctaLabel: 'Current Plan' },
            { id: 'p2', title: 'Growth', price: '₹1,499 / mo', description: 'Full analytics & team seats.', ctaLabel: 'Upgrade' },
            { id: 'p3', title: 'Enterprise', price: '₹4,999 / mo', description: 'Dedicated SLA & custom integrations.', ctaLabel: 'Contact Sales' },
          ],
        },
      ],
    },
    {
      name: 'Team & Permissions',
      role: 'crud',
      group: 'Administration',
      ctaLabel: 'Invite Member',
      sections: [
        {
          id: 'team-cards',
          type: 'cards',
          layout: 'grid',
          title: 'Team Directory',
          subtitle: 'Assign workspace roles and review recent access updates.',
          buttons: [{ id: 'tm1', label: 'Go to Settings', href: '#settings', variant: 'primary' }],
          items: [
            { id: 'tm-1', title: 'Elena Rostova', subtitle: 'Workspace Owner', description: 'Full administrative and billing permissions.', tag: 'Admin' },
            { id: 'tm-2', title: 'Marcus Vance', subtitle: 'Product Lead', description: 'Can edit flows, screens, and design tokens.', tag: 'Editor' },
            { id: 'tm-3', title: 'Priya Sharma', subtitle: 'Operations Analyst', description: 'Read and export access to reports.', tag: 'Viewer' },
          ],
        },
      ],
    },
    {
      name: 'Notifications',
      role: 'operations',
      group: 'Core App',
      ctaLabel: 'Mark All Read',
      sections: [
        {
          id: 'notif-list',
          type: 'cards',
          layout: 'list',
          title: 'Activity & Alerts',
          subtitle: 'Recent system updates and team mentions.',
          buttons: [],
          items: [
            { id: 'n1', title: 'New workspace milestone reached', description: 'Monthly throughput exceeded target by 14%.', tag: 'Today' },
            { id: 'n2', title: 'Design system updated', description: 'Primary typography and spacing tokens synced.', tag: 'Yesterday' },
          ],
        },
      ],
    },
    {
      name: 'Settings',
      role: 'settings',
      group: 'Administration',
      ctaLabel: 'Save Settings',
      sections: [
        {
          id: 'settings-main',
          type: 'form',
          layout: 'split',
          title: 'Workspace Preferences',
          subtitle: 'Configure domain settings, notification preferences, and security policies.',
          buttons: [{ id: 'st1', label: 'Return to Dashboard', href: '#dashboard', variant: 'primary' }],
          items: [],
          formFields: [
            { id: 'org', label: 'Organization Name', type: 'text', placeholder: brandName, required: true },
            { id: 'email', label: 'Support Contact', type: 'email', placeholder: 'support@company.com', required: true },
          ],
        },
      ],
    },
  ];
}

function buildScreenWebsite(
  bp: ScreenBlueprint,
  brandName: string,
  category: string,
  ds: DesignSystemSpec,
  navLabels: { label: string; targetId: string }[]
): GeneratedWebsite {
  const base: GeneratedWebsite = {
    id: `site-${slugify(bp.name)}-${Date.now()}`,
    brandName,
    tagline: `${bp.name} · ${brandName}`,
    category,
    theme: {
      primaryColor: ds.colors.primary,
      secondaryColor: ds.colors.secondary,
      accentColor: ds.colors.accent,
      backgroundColor: ds.colors.background,
      surfaceColor: ds.colors.surface,
      textColor: ds.colors.text,
      headingFont: ds.typography.headingFont,
      bodyFont: ds.typography.bodyFont,
      spacing: ds.density === 'Compact' ? 'compact' : ds.density === 'Spacious' ? 'relaxed' : 'comfortable',
      borderRadius: ds.buttons.borderRadius,
    },
    navigation: navLabels.slice(0, 5).map((n, i) => ({
      id: `nav-${i}`,
      label: n.label,
      href: `#${n.targetId}`,
    })),
    headerCta: {
      id: 'hcta',
      label: bp.ctaLabel,
      href: '#dashboard',
      variant: 'primary',
    },
    sections: JSON.parse(JSON.stringify(bp.sections)),
    footer: {
      copyright: `© 2026 ${brandName}. Built with RaiDesign-AI Multi-Screen Studio.`,
      description: `Consistent ${ds.style} design system across all application screens.`,
      columns: [
        {
          title: 'Screens',
          links: navLabels.slice(0, 4).map((n) => ({ label: n.label, href: `#${n.targetId}` })),
        },
        {
          title: 'Platform',
          links: [
            { label: 'Design System', href: '#design-system' },
            { label: 'Support', href: '#settings' },
          ],
        },
      ],
    },
  };

  return applyDesignSystemToWebsite(base, ds);
}

export function generateDesignVariations(
  config: DesignConfig,
  count = 3,
  offset = 0
): DesignVariation[] {
  const { brandName, domainKey } = inferBrandName(config.prompt);
  const baseBlueprint = getDomainBlueprints(domainKey, brandName, config.prompt)[0];
  const letters = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

  const presets: Array<{
    name: string;
    style: DesignStyleOption;
    layout: LayoutOption;
    rationale: string;
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    surface: string;
    text: string;
    headingFont: SiteTheme['headingFont'];
    borderRadius: SiteTheme['borderRadius'];
  }> = [
    {
      name: 'Executive Signal Blue',
      style: config.designStyle,
      layout: config.layout,
      rationale: 'Balanced crisp white surface, RaiDesign Deep Blue anchors, and Golden Yellow highlights.',
      primary: config.colorTheme === 'Custom' ? config.customPrimaryColor : '#0F3D6E',
      secondary: '#15803D',
      accent: config.colorTheme === 'Custom' ? config.customAccentColor : '#D99B06',
      background: config.colorTheme === 'Dark' ? '#0B1120' : '#FFFFFF',
      surface: config.colorTheme === 'Dark' ? '#111827' : '#F8FAFC',
      text: config.colorTheme === 'Dark' ? '#F8FAFC' : '#0F172A',
      headingFont: config.headingFont,
      borderRadius: config.borderRadius,
    },
    {
      name: 'Editorial Crimson & Ivory',
      style: 'Premium',
      layout: 'Top Navigation',
      rationale: 'Warm editorial authority pairing Fraunces display headlines with Signal Red CTAs.',
      primary: '#C82333',
      secondary: '#0F3D6E',
      accent: '#D99B06',
      background: '#FFFFFF',
      surface: '#F9FAFB',
      text: '#111827',
      headingFont: 'Fraunces',
      borderRadius: 'sharp',
    },
    {
      name: 'Midnight Glass Studio',
      style: 'Glassmorphism',
      layout: 'Dashboard',
      rationale: 'High-contrast dark slate workspace with Signal Green operational accents and soft corners.',
      primary: '#15803D',
      secondary: '#2563EB',
      accent: '#D99B06',
      background: '#0B1120',
      surface: '#111827',
      text: '#F8FAFC',
      headingFont: 'Manrope',
      borderRadius: 'soft',
    },
    {
      name: 'Minimalist Slate Grid',
      style: 'Minimal',
      layout: 'Full-width',
      rationale: 'Ultra-clean monochrome geometry with crisp hairline borders and high tabular clarity.',
      primary: '#0F172A',
      secondary: '#0F3D6E',
      accent: '#C82333',
      background: '#FFFFFF',
      surface: '#F1F5F9',
      text: '#0F172A',
      headingFont: 'DM Sans',
      borderRadius: 'sharp',
    },
    {
      name: 'Emerald Operations Console',
      style: 'Corporate',
      layout: 'Sidebar',
      rationale: 'Structured portal hierarchy ideal for dense tables, attendance logs, and multi-role teams.',
      primary: '#15803D',
      secondary: '#0F3D6E',
      accent: '#D99B06',
      background: '#FFFFFF',
      surface: '#F8FAFC',
      text: '#0F172A',
      headingFont: 'Plus Jakarta Sans',
      borderRadius: 'rounded',
    },
    {
      name: 'Amber Creative Suite',
      style: 'Creative',
      layout: 'Top Navigation',
      rationale: 'Expressive Golden Yellow primary actions balanced with Deep Blue structural navigation.',
      primary: '#B45309',
      secondary: '#0F3D6E',
      accent: '#C82333',
      background: '#FFFFFF',
      surface: '#FFFBEB',
      text: '#0F172A',
      headingFont: 'Manrope',
      borderRadius: 'soft',
    },
  ];

  const results: DesignVariation[] = [];
  for (let i = 0; i < count; i++) {
    const idx = (offset + i) % presets.length;
    const p = presets[idx];
    const letter = letters[offset + i] || String(offset + i + 1);
    const ds = buildDesignSystemFromConfig(config, p);
    const previewWebsite = buildScreenWebsite(baseBlueprint, brandName, config.screenType, ds, [
      { label: 'Overview', targetId: 'landing' },
      { label: 'Login', targetId: 'login' },
      { label: 'Dashboard', targetId: 'dashboard' },
      { label: 'Settings', targetId: 'settings' },
    ]);

    results.push({
      id: `var-${Date.now()}-${letter}`,
      label: `Design Option ${letter}`,
      name: p.name,
      rationale: p.rationale,
      style: p.style,
      designSystem: ds,
      previewWebsite,
    });
  }

  return results;
}

export function computeCanvasPosition(index: number): { x: number; y: number } {
  const cols = 4;
  const col = index % cols;
  const row = Math.floor(index / cols);
  return {
    x: 48 + col * 360,
    y: 48 + row * 340,
  };
}

export function buildAutoConnections(screens: MultiScreenItem[]): ScreenConnection[] {
  const byName = (keyword: string) =>
    screens.find((s) => s.name.toLowerCase().includes(keyword.toLowerCase()));

  const landing = byName('landing') || screens[0];
  const login = byName('login');
  const signup = byName('signup');
  const dashboard = byName('dashboard') || screens[Math.min(3, screens.length - 1)];
  const settings = byName('settings');

  const connections: ScreenConnection[] = [];
  const addConn = (
    from: MultiScreenItem | undefined,
    to: MultiScreenItem | undefined,
    triggerLabel: string,
    triggerType: ScreenConnection['triggerType']
  ) => {
    if (!from || !to || from.id === to.id) return;
    connections.push({
      id: `conn-${from.id}-${to.id}-${connections.length}`,
      fromScreenId: from.id,
      toScreenId: to.id,
      triggerLabel,
      triggerType,
    });
  };

  if (landing && login) addConn(landing, login, landing.website.headerCta.label || 'Login', 'button');
  if (landing && signup) addConn(landing, signup, 'Register / Sign Up', 'button');
  if (login && dashboard) addConn(login, dashboard, 'Sign In to Dashboard', 'form');
  if (signup && dashboard) addConn(signup, dashboard, 'Create Account', 'form');

  // Connect dashboard to operational screens
  if (dashboard) {
    const others = screens.filter(
      (s) =>
        s.id !== dashboard.id &&
        s.id !== landing?.id &&
        s.id !== login?.id &&
        s.id !== signup?.id
    );
    others.slice(0, 4).forEach((target) => {
      addConn(dashboard, target, target.name, 'nav');
    });
    if (settings && !others.slice(0, 4).some((o) => o.id === settings.id)) {
      addConn(dashboard, settings, 'Settings', 'nav');
    }
  }

  // Fallback linear chain if few screens matched keywords
  if (connections.length === 0 && screens.length > 1) {
    for (let i = 0; i < screens.length - 1; i++) {
      addConn(screens[i], screens[i + 1], `Next: ${screens[i + 1].name}`, 'button');
    }
  }

  return connections;
}

export function generateMultiScreenProjectDemo(
  config: DesignConfig,
  designSystem: DesignSystemSpec,
  selectedVariationId: string | null = null
): MultiScreenProject {
  const { brandName, domainKey } = inferBrandName(config.prompt);
  const allBlueprints = getDomainBlueprints(domainKey, brandName, config.prompt);
  const count = Math.max(1, Math.min(12, config.screenCount || 6));

  const chosenBlueprints: ScreenBlueprint[] = [];
  for (let i = 0; i < count; i++) {
    if (i < allBlueprints.length) {
      chosenBlueprints.push(allBlueprints[i]);
    } else {
      const idx = i + 1;
      chosenBlueprints.push({
        name: `Module Screen ${idx}`,
        role: 'custom',
        group: 'Extended',
        ctaLabel: 'Open Dashboard',
        sections: [
          {
            id: `ext-${idx}`,
            type: 'cards',
            layout: 'grid',
            title: `${brandName} Module ${idx}`,
            subtitle: `Extended application view generated for "${config.prompt.slice(0, 60)}"`,
            buttons: [{ id: `eb-${idx}`, label: 'Return to Dashboard', href: '#dashboard', variant: 'primary' }],
            items: [
              { id: `ei-${idx}-1`, title: 'Primary Workflow', description: 'Configure records and permissions.', tag: 'Active' },
              { id: `ei-${idx}-2`, title: 'Activity Summary', description: 'Recent actions and audit trail.', tag: 'Live' },
            ],
          },
        ],
      });
    }
  }

  const navTargets = chosenBlueprints.map((bp) => ({
    label: bp.name,
    targetId: slugify(bp.name),
  }));

  const screens: MultiScreenItem[] = chosenBlueprints.map((bp, index) => ({
    id: `scr-${slugify(bp.name)}-${index + 1}`,
    name: bp.name,
    role: bp.role,
    group: bp.group,
    order: index,
    position: computeCanvasPosition(index),
    screenType: config.screenType,
    layout: designSystem.layout,
    website: buildScreenWebsite(bp, brandName, config.screenType, designSystem, navTargets),
  }));

  const connections = buildAutoConnections(screens);

  return {
    id: `msproj-${Date.now()}`,
    name: `${brandName} Suite`,
    prompt: config.prompt,
    config,
    designSystem,
    screens,
    connections,
    entryScreenId: screens[0]?.id || '',
    variations: [],
    selectedVariationId,
    updatedAt: new Date().toISOString(),
  };
}

export function createNewBlankScreen(
  project: MultiScreenProject,
  name: string,
  group = 'Custom'
): MultiScreenItem {
  const index = project.screens.length;
  const navTargets = project.screens.map((s) => ({ label: s.name, targetId: slugify(s.name) }));
  const bp: ScreenBlueprint = {
    name,
    role: 'custom',
    group,
    ctaLabel: 'Dashboard',
    sections: [
      {
        id: `sec-new-${Date.now()}`,
        type: 'hero',
        layout: 'split',
        badgeText: group,
        title: name,
        subtitle: `Custom screen inside ${project.name}. Ask AI to populate metrics, forms, or tables.`,
        buttons: [{ id: 'b-new', label: 'Primary Action', href: '#dashboard', variant: 'primary' }],
        items: [],
      },
      {
        id: `sec-new-cards-${Date.now()}`,
        type: 'cards',
        layout: 'grid',
        title: `${name} Overview`,
        subtitle: 'Structured content blocks synchronized with your project design system.',
        buttons: [],
        items: [
          { id: 'nc1', title: 'Summary Metric', metric: '100%', description: 'Aligned with global tokens.' },
          { id: 'nc2', title: 'Action Card', description: 'Click to wire prototype navigation.', ctaLabel: 'Continue' },
        ],
      },
    ],
  };

  return {
    id: `scr-${slugify(name)}-${Date.now()}`,
    name,
    role: 'custom',
    group,
    order: index,
    position: computeCanvasPosition(index),
    screenType: project.config.screenType,
    layout: project.designSystem.layout,
    website: buildScreenWebsite(
      bp,
      project.name.replace(/\s+Suite$/i, ''),
      project.config.screenType,
      project.designSystem,
      navTargets
    ),
  };
}

export interface ScreenEditOutcome {
  updatedScreens: MultiScreenItem[];
  updatedDesignSystem?: DesignSystemSpec;
  heroAlternatives?: SiteSection[];
  summary: string;
}

export function applyAiScreenEditDemo(params: {
  targetScreen: MultiScreenItem;
  allScreens: MultiScreenItem[];
  designSystem: DesignSystemSpec;
  instruction: string;
}): ScreenEditOutcome {
  const { targetScreen, allScreens, designSystem, instruction } = params;
  const lower = instruction.toLowerCase();

  // Case 1: Apply design system to all screens
  if (lower.includes('all screens') && lower.includes('design system')) {
    const synced = allScreens.map((s) => ({
      ...s,
      layout: designSystem.layout,
      website: applyDesignSystemToWebsite(s.website, designSystem),
    }));
    return {
      updatedScreens: synced,
      summary: 'Applied the active Design System consistently across all screens.',
    };
  }

  // Case 2: Generate three alternative hero sections
  if (lower.includes('three') && lower.includes('hero')) {
    const baseHero = targetScreen.website.sections.find((s) => s.type === 'hero') || targetScreen.website.sections[0];
    const baseTitle = baseHero?.title || targetScreen.name;
    const alts: SiteSection[] = [
      {
        id: `hero-alt-1-${Date.now()}`,
        type: 'hero',
        layout: 'split',
        badgeText: 'Option 1 · Split Visual Hero',
        title: baseTitle,
        subtitle: 'High-clarity split layout pairing bold typography with a dedicated showcase frame.',
        imageUrl: BRAND_IMAGE_MAP.studio,
        buttons: [
          { id: 'ha1', label: 'Start Workspace', href: '#dashboard', variant: 'primary' },
          { id: 'ha2', label: 'View Demo', href: '#preview', variant: 'secondary' },
        ],
        items: [],
      },
      {
        id: `hero-alt-2-${Date.now()}`,
        type: 'hero',
        layout: 'centered',
        badgeText: 'Option 2 · Centered Editorial',
        title: `${targetScreen.name}: Designed for Speed & Clarity`,
        subtitle: 'Focused single-column executive headline with dual action buttons and zero visual distraction.',
        buttons: [
          { id: 'ha3', label: 'Get Started Now', href: '#signup', variant: 'primary' },
          { id: 'ha4', label: 'Explore Modules', href: '#features', variant: 'secondary' },
        ],
        items: [],
      },
      {
        id: `hero-alt-3-${Date.now()}`,
        type: 'hero',
        layout: 'split',
        badgeText: 'Option 3 · Product Showcase',
        title: `Elevate ${targetScreen.website.brandName} Operations`,
        subtitle: 'Conversion-focused header crafted with real-time metrics framing and direct portal entry.',
        imageUrl: BRAND_IMAGE_MAP.business,
        buttons: [
          { id: 'ha5', label: 'Open Portal', href: '#dashboard', variant: 'primary' },
        ],
        items: [],
      },
    ];

    const updatedScreen: MultiScreenItem = {
      ...targetScreen,
      website: {
        ...targetScreen.website,
        sections: [
          alts[0],
          ...targetScreen.website.sections.filter((s) => s.id !== baseHero?.id),
        ],
      },
    };
    return {
      updatedScreens: allScreens.map((s) => (s.id === targetScreen.id ? updatedScreen : s)),
      heroAlternatives: alts,
      summary: `Generated 3 alternative hero sections for "${targetScreen.name}". Select any variant in the inspector.`,
    };
  }

  // Case 3: Dark mode on screen
  if (lower.includes('dark mode') || lower.includes('dark theme')) {
    const darkSite: GeneratedWebsite = {
      ...targetScreen.website,
      theme: {
        ...targetScreen.website.theme,
        backgroundColor: '#0B1120',
        surfaceColor: '#111827',
        textColor: '#F8FAFC',
        primaryColor: '#2563EB',
      },
    };
    return {
      updatedScreens: allScreens.map((s) =>
        s.id === targetScreen.id ? { ...s, website: darkSite } : s
      ),
      summary: `Switched "${targetScreen.name}" to high-contrast Dark Mode.`,
    };
  }

  // Case 4: Generate mobile version
  if (lower.includes('mobile')) {
    const mobileScreen: MultiScreenItem = {
      ...targetScreen,
      id: `scr-mobile-${Date.now()}`,
      name: `${targetScreen.name} (Mobile)`,
      screenType: 'Mobile App',
      layout: 'Full-width',
      order: allScreens.length,
      position: computeCanvasPosition(allScreens.length),
      website: {
        ...JSON.parse(JSON.stringify(targetScreen.website)),
        theme: {
          ...targetScreen.website.theme,
          spacing: 'compact',
          borderRadius: 'soft',
        },
      },
    };
    return {
      updatedScreens: [...allScreens, mobileScreen],
      summary: `Created mobile-optimized screen "${mobileScreen.name}" on the canvas.`,
    };
  }

  // Case 5: Improve navigation
  if (lower.includes('navigation') || lower.includes('navbar') || lower.includes('menu')) {
    const improvedNav = allScreens.slice(0, 6).map((s, idx) => ({
      id: `nav-imp-${idx}`,
      label: s.name,
      href: `#${slugify(s.name)}`,
    }));
    return {
      updatedScreens: allScreens.map((s) =>
        s.id === targetScreen.id
          ? {
              ...s,
              website: {
                ...s.website,
                navigation: improvedNav,
                headerCta: { ...s.website.headerCta, label: 'Quick Action' },
              },
            }
          : s
      ),
      summary: `Refined navigation structure on "${targetScreen.name}" with ${improvedNav.length} linked screen routes.`,
    };
  }

  // Case 6: More premium / general copy & section upgrade
  const upgradedSections = targetScreen.website.sections.map((sec, idx) =>
    idx === 0
      ? {
          ...sec,
          badgeText: 'Refined Executive Layout',
          title: sec.title.includes('—') ? sec.title : `${sec.title} · Executive Edition`,
          subtitle: `${sec.subtitle} Enhanced with refined visual hierarchy and high-contrast actions.`,
        }
      : sec
  );

  if (!upgradedSections.some((s) => s.type === 'metrics')) {
    upgradedSections.push({
      id: `sec-premium-kpi-${Date.now()}`,
      type: 'metrics',
      layout: 'grid',
      title: 'Key Performance Indicators',
      subtitle: 'Added via AI Screen Refinement.',
      buttons: [],
      items: [
        { id: 'pk1', title: 'Efficiency Gain', metric: '+38%', description: 'Streamlined operational workflow' },
        { id: 'pk2', title: 'Adoption Score', metric: '98.2%', description: 'Verified across active seats' },
      ],
    });
  }

  return {
    updatedScreens: allScreens.map((s) =>
      s.id === targetScreen.id
        ? {
            ...s,
            website: {
              ...s.website,
              theme: {
                ...s.website.theme,
                headingFont: lower.includes('premium') ? 'Fraunces' : s.website.theme.headingFont,
              },
              sections: upgradedSections,
            },
          }
        : s
    ),
    summary: `Refined "${targetScreen.name}" based on: "${instruction}".`,
  };
}
