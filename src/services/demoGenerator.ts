import { GeneratedWebsite, SiteSection, UploadedFile } from '../types';
import { TEMPLATES_GALLERY } from '../data/templates';

function cloneSite(site: GeneratedWebsite): GeneratedWebsite {
  return JSON.parse(JSON.stringify(site));
}

function titleCase(str: string): string {
  return str
    .replace(/[^a-zA-Z0-9\s-]/g, ' ')
    .trim()
    .split(/\s+/)
    .slice(0, 4)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
}

function pickBaseTemplateByPrompt(prompt: string): GeneratedWebsite {
  const q = prompt.toLowerCase();

  if (q.includes('railway') || q.includes('train') || q.includes('transit') || q.includes('metro')) {
    return cloneSite(TEMPLATES_GALLERY.find((t) => t.id === 'tpl-dashboard-ops')!.website);
  }
  if (q.includes('school') || q.includes('university') || q.includes('student') || q.includes('education') || q.includes('academy')) {
    return cloneSite(TEMPLATES_GALLERY.find((t) => t.id === 'tpl-education-portal')!.website);
  }
  if (q.includes('e-commerce') || q.includes('ecommerce') || q.includes('shop') || q.includes('store') || q.includes('product')) {
    return cloneSite(TEMPLATES_GALLERY.find((t) => t.id === 'tpl-ecommerce-atelier')!.website);
  }
  if (q.includes('portfolio') || q.includes('photographer') || q.includes('designer')) {
    return cloneSite(TEMPLATES_GALLERY.find((t) => t.id === 'tpl-portfolio-design')!.website);
  }
  if (q.includes('restaurant') || q.includes('cafe') || q.includes('bistro') || q.includes('dining') || q.includes('menu')) {
    return cloneSite(TEMPLATES_GALLERY.find((t) => t.id === 'tpl-restaurant-oma')!.website);
  }
  if (q.includes('real estate') || q.includes('property') || q.includes('housing') || q.includes('homes')) {
    return cloneSite(TEMPLATES_GALLERY.find((t) => t.id === 'tpl-realestate-haven')!.website);
  }
  if (q.includes('blog') || q.includes('journal') || q.includes('magazine') || q.includes('article')) {
    return cloneSite(TEMPLATES_GALLERY.find((t) => t.id === 'tpl-blog-journal')!.website);
  }
  if (q.includes('admin')) {
    return cloneSite(TEMPLATES_GALLERY.find((t) => t.id === 'tpl-admin-portal')!.website);
  }
  if (q.includes('saas') || q.includes('dashboard') || q.includes('analytics')) {
    return cloneSite(TEMPLATES_GALLERY.find((t) => t.id === 'tpl-saas-platform')!.website);
  }
  if (q.includes('health') || q.includes('clinic') || q.includes('medical') || q.includes('hospital')) {
    return cloneSite(TEMPLATES_GALLERY.find((t) => t.id === 'tpl-healthcare-clinic')!.website);
  }
  if (q.includes('travel') || q.includes('hotel') || q.includes('tour')) {
    return cloneSite(TEMPLATES_GALLERY.find((t) => t.id === 'tpl-travel-expeditions')!.website);
  }
  if (q.includes('agency') || q.includes('studio')) {
    return cloneSite(TEMPLATES_GALLERY.find((t) => t.id === 'tpl-agency-studio')!.website);
  }
  if (q.includes('personal') || q.includes('resume')) {
    return cloneSite(TEMPLATES_GALLERY.find((t) => t.id === 'tpl-personal-site')!.website);
  }
  if (q.includes('landing')) {
    return cloneSite(TEMPLATES_GALLERY.find((t) => t.id === 'tpl-landing-launch')!.website);
  }

  return cloneSite(TEMPLATES_GALLERY[0].website);
}

export function generateDemoWebsite(params: {
  prompt: string;
  moduleId?: string;
  currentWebsite?: GeneratedWebsite;
  targetSectionId?: string;
  attachments?: UploadedFile[];
}): { website: GeneratedWebsite; summary: string } {
  const { prompt, moduleId, currentWebsite, targetSectionId, attachments } = params;
  const q = prompt.toLowerCase();

  // Image attachment helper
  const firstImageAttachment = attachments?.find((f) => f.mimeType.startsWith('image/') && f.dataUrl);

  // Case 1: Refining a specific section in existing website
  if (currentWebsite && targetSectionId) {
    const updated = cloneSite(currentWebsite);
    const idx = updated.sections.findIndex((s) => s.id === targetSectionId);
    if (idx !== -1) {
      const target = updated.sections[idx];
      if (q.includes('shorter') || q.includes('concise')) {
        target.subtitle = target.subtitle.split('.')[0] + '. Built for clarity and speed.';
      } else if (q.includes('bold') || q.includes('strong') || q.includes('improve')) {
        target.title = `${target.title} — Optimized`;
        target.subtitle = `${target.subtitle} Enhanced for conversion clarity and responsive balance.`;
      } else {
        target.subtitle = `Refined for "${prompt.trim()}". ${target.subtitle}`;
      }
      if (firstImageAttachment?.dataUrl) {
        target.imageUrl = firstImageAttachment.dataUrl;
      }
      updated.sections[idx] = target;
      return {
        website: updated,
        summary: `Updated "${target.title}" section using Demo Mode based on your refinement prompt.`,
      };
    }
  }

  // Case 2: Refining an entire existing website
  if (currentWebsite && (moduleId === 'color-theme-assistant' || q.includes('dark') || q.includes('color') || q.includes('yellow') || q.includes('green') || q.includes('red') || q.includes('blue') || q.includes('pricing') || q.includes('add section'))) {
    const updated = cloneSite(currentWebsite);
    const changes: string[] = [];

    if (q.includes('dark')) {
      updated.theme.backgroundColor = '#0F172A';
      updated.theme.surfaceColor = '#1E293B';
      updated.theme.textColor = '#F8FAFC';
      changes.push('switched to dark surface palette');
    } else if (q.includes('light')) {
      updated.theme.backgroundColor = '#FFFFFF';
      updated.theme.surfaceColor = '#F8FAFC';
      updated.theme.textColor = '#0F172A';
      changes.push('switched to crisp light palette');
    }

    if (q.includes('red')) {
      updated.theme.primaryColor = '#C82333';
      changes.push('applied Signal Red primary accent');
    } else if (q.includes('green')) {
      updated.theme.primaryColor = '#15803D';
      changes.push('applied Signal Green primary accent');
    } else if (q.includes('yellow') || q.includes('gold')) {
      updated.theme.secondaryColor = '#D99B06';
      changes.push('applied Golden Yellow accent');
    } else if (q.includes('blue')) {
      updated.theme.primaryColor = '#0F3D6E';
      changes.push('applied Deep Blue primary accent');
    }

    if (q.includes('pricing') && !updated.sections.some((s) => s.type === 'pricing')) {
      const pricingSec: SiteSection = {
        id: `sec-${Date.now()}`,
        type: 'pricing',
        layout: 'grid',
        title: 'Flexible Plans',
        subtitle: 'Choose the tier that matches your operational scale.',
        buttons: [],
        items: [
          { id: 'pr1', title: 'Standard', subtitle: 'For small teams', price: '$29 / mo', description: 'Core features, standard exports, email support.', ctaLabel: 'Get Started' },
          { id: 'pr2', title: 'Pro', subtitle: 'For growing orgs', price: '$79 / mo', tag: 'Popular', description: 'Unlimited workspaces, custom domains, priority SLA.', ctaLabel: 'Start Pro' },
          { id: 'pr3', title: 'Enterprise', subtitle: 'For large scale', price: 'Custom', description: 'Dedicated support, SSO, and compliance controls.', ctaLabel: 'Contact Sales' },
        ],
      };
      updated.sections.push(pricingSec);
      changes.push('added 3-tier pricing section');
    }

    if (q.includes('testimonial') && !updated.sections.some((s) => s.type === 'testimonials')) {
      updated.sections.push({
        id: `sec-${Date.now()}-t`,
        type: 'testimonials',
        layout: 'grid',
        title: 'Client Feedback',
        subtitle: 'Verified stories from organizations using our platform.',
        buttons: [],
        items: [
          { id: 't1', title: 'Nadia Vance', subtitle: 'Director of Operations', description: 'Streamlined our internal portal rollout across four regional teams.' },
          { id: 't2', title: 'Tomasz Nowak', subtitle: 'Product Lead', description: 'Clean responsive layouts out of the box with zero CSS conflicts.' },
        ],
      });
      changes.push('added client testimonials section');
    }

    if (changes.length > 0) {
      return {
        website: updated,
        summary: `Applied updates (${changes.join(', ')}) in Demo Mode.`,
      };
    }
  }

  // Case 3: Fresh website generation from prompt
  const base = pickBaseTemplateByPrompt(prompt);
  base.id = `site-${Date.now()}`;

  // Personalize hero with user prompt essence if prompt isn't an exact template name
  const cleanedBrand = titleCase(
    prompt
      .replace(/create\s+(a|an)\s+/gi, '')
      .replace(/\b(website|portal|dashboard|modern|professional|for|with|and)\b/gi, ' ')
  );

  if (cleanedBrand.length >= 4 && !q.includes('meridian') && !q.includes('vesper')) {
    if (q.includes('railway')) {
      base.brandName = 'RailHub Information';
    } else if (q.includes('school')) {
      base.brandName = 'Crestview School Portal';
    } else if (cleanedBrand.split(' ').length <= 3) {
      base.brandName = cleanedBrand;
    }
  }

  if (firstImageAttachment?.dataUrl && base.sections[0]) {
    base.sections[0].imageUrl = firstImageAttachment.dataUrl;
  }

  if (moduleId === 'color-theme-assistant') {
    base.theme.primaryColor = '#0F3D6E';
    base.theme.secondaryColor = '#D99B06';
  }

  return {
    website: base,
    summary: `Generated "${base.brandName}" (${base.category}) with ${base.sections.length} responsive sections in Demo Mode.`,
  };
}
