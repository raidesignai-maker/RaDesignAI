import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Edit3,
  Image as ImageIcon,
  Trash2,
  CheckCircle2,
} from 'lucide-react';
import { GeneratedWebsite, SiteSection, ViewportMode } from '../types';

interface WebsitePreviewProps {
  website: GeneratedWebsite;
  viewport: ViewportMode;
  editMode?: boolean;
  selectedSectionId?: string | null;
  onSelectSection?: (sectionId: string) => void;
  onMoveSection?: (sectionId: string, dir: 'up' | 'down') => void;
  onDuplicateSection?: (sectionId: string) => void;
  onDeleteSection?: (sectionId: string) => void;
  reloadNonce?: number;
}

export const WebsitePreview: React.FC<WebsitePreviewProps> = ({
  website,
  viewport,
  editMode = false,
  selectedSectionId,
  onSelectSection,
  onMoveSection,
  onDuplicateSection,
  onDeleteSection,
  reloadNonce = 0,
}) => {
  const [submittedForms, setSubmittedForms] = useState<Record<string, boolean>>({});
  const { theme } = website;

  const widthClass =
    viewport === 'mobile'
      ? 'max-w-[390px] mx-auto'
      : viewport === 'tablet'
      ? 'max-w-[768px] mx-auto'
      : 'w-full';

  const padYClass =
    theme.spacing === 'compact'
      ? 'py-10'
      : theme.spacing === 'relaxed'
      ? 'py-20'
      : 'py-14';

  const radiusClass =
    theme.borderRadius === 'sharp'
      ? 'rounded'
      : theme.borderRadius === 'soft'
      ? 'rounded-2xl'
      : 'rounded-xl';

  const handlePreviewFormSubmit = (e: React.FormEvent, secId: string) => {
    e.preventDefault();
    setSubmittedForms((prev) => ({ ...prev, [secId]: true }));
  };

  const renderSectionContent = (sec: SiteSection, idx: number) => {
    const isAltSurface = idx % 2 === 1;
    const bg = sec.backgroundColor || (isAltSurface ? theme.surfaceColor : theme.backgroundColor);

    if (sec.type === 'hero') {
      const hasSplitMedia = sec.layout === 'split' && Boolean(sec.imageUrl);
      return (
        <div
          style={{ backgroundColor: bg }}
          className={`${padYClass} px-6 sm:px-10 transition-colors`}
        >
          <div
            className={`max-w-6xl mx-auto ${
              hasSplitMedia && viewport === 'desktop'
                ? 'grid grid-cols-1 lg:grid-cols-12 gap-8 items-center'
                : sec.layout === 'centered'
                ? 'text-center max-w-3xl mx-auto'
                : 'max-w-4xl'
            }`}
          >
            <div className={hasSplitMedia && viewport === 'desktop' ? 'lg:col-span-7' : ''}>
              {sec.badgeText && (
                <p
                  className="text-xs font-semibold tracking-wide mb-3"
                  style={{ color: theme.primaryColor }}
                >
                  {sec.badgeText}
                </p>
              )}
              <h1
                style={{ fontFamily: theme.headingFont, color: theme.textColor }}
                className={`${
                  viewport === 'mobile' ? 'text-2xl' : 'text-3xl sm:text-4xl lg:text-[42px]'
                } font-bold leading-tight tracking-tight`}
              >
                {sec.title}
              </h1>
              <p
                style={{ fontFamily: theme.bodyFont, color: theme.textColor }}
                className={`mt-4 text-sm sm:text-base opacity-80 leading-relaxed ${
                  sec.layout === 'centered' ? 'mx-auto max-w-2xl' : 'max-w-2xl'
                }`}
              >
                {sec.subtitle}
              </p>
              {sec.buttons.length > 0 && (
                <div
                  className={`mt-6 flex flex-wrap gap-3 ${
                    sec.layout === 'centered' ? 'justify-center' : ''
                  }`}
                >
                  {sec.buttons.map((btn) => (
                    <a
                      key={btn.id}
                      href={btn.href}
                      onClick={(e) => e.preventDefault()}
                      style={
                        btn.variant === 'primary'
                          ? { backgroundColor: theme.primaryColor, color: '#FFFFFF' }
                          : { borderColor: 'rgba(148,163,184,0.45)', color: theme.textColor }
                      }
                      className={`inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold ${radiusClass} border transition-opacity hover:opacity-90`}
                    >
                      {btn.label}
                    </a>
                  ))}
                </div>
              )}
            </div>

            {sec.imageUrl && (
              <div className={hasSplitMedia && viewport === 'desktop' ? 'lg:col-span-5' : 'mt-8'}>
                <div className={`overflow-hidden ${radiusClass} border border-slate-200/70 shadow-sm`}>
                  <img
                    src={sec.imageUrl}
                    alt={sec.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-56 sm:h-72 object-cover"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      );
    }

    if (sec.type === 'form') {
      const isSubmitted = submittedForms[sec.id];
      return (
        <div style={{ backgroundColor: bg }} className={`${padYClass} px-6 sm:px-10`}>
          <div
            className={`max-w-6xl mx-auto ${
              viewport === 'desktop' && sec.layout === 'split'
                ? 'grid grid-cols-1 lg:grid-cols-12 gap-10 items-start'
                : 'max-w-2xl mx-auto'
            }`}
          >
            <div className={viewport === 'desktop' && sec.layout === 'split' ? 'lg:col-span-5' : 'mb-6'}>
              <h2
                style={{ fontFamily: theme.headingFont, color: theme.textColor }}
                className="text-2xl sm:text-3xl font-bold tracking-tight"
              >
                {sec.title}
              </h2>
              <p
                style={{ fontFamily: theme.bodyFont, color: theme.textColor }}
                className="mt-3 text-sm sm:text-base opacity-80 leading-relaxed"
              >
                {sec.subtitle}
              </p>
            </div>

            <form
              onSubmit={(e) => handlePreviewFormSubmit(e, sec.id)}
              style={{ backgroundColor: theme.surfaceColor }}
              className={`${
                viewport === 'desktop' && sec.layout === 'split' ? 'lg:col-span-7' : ''
              } p-6 border border-slate-200/80 ${radiusClass} space-y-4`}
            >
              {(sec.formFields || []).map((field) => (
                <div key={field.id}>
                  <label
                    style={{ color: theme.textColor }}
                    className="block text-xs font-semibold mb-1.5 opacity-90"
                  >
                    {field.label}
                  </label>
                  {field.type === 'textarea' ? (
                    <textarea
                      rows={3}
                      required={field.required}
                      placeholder={field.placeholder}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300/80 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-400"
                    />
                  ) : (
                    <input
                      type={field.type}
                      required={field.required}
                      placeholder={field.placeholder}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300/80 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-400"
                    />
                  )}
                </div>
              ))}
              <div className="flex items-center justify-between gap-3 pt-1">
                <button
                  type="submit"
                  style={{ backgroundColor: theme.primaryColor }}
                  className={`px-5 py-2.5 text-sm font-semibold text-white ${radiusClass} hover:opacity-90`}
                >
                  {sec.buttons[0]?.label || 'Submit'}
                </button>
                {isSubmitted && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-green-700">
                    <CheckCircle2 className="w-4 h-4" />
                    Request submitted (Preview)
                  </span>
                )}
              </div>
            </form>
          </div>
        </div>
      );
    }

    const gridCols =
      viewport === 'mobile'
        ? 'grid-cols-1'
        : sec.layout === 'list'
        ? 'grid-cols-1'
        : sec.type === 'metrics'
        ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
        : sec.items.length === 2
        ? 'grid-cols-1 md:grid-cols-2'
        : 'grid-cols-1 md:grid-cols-3';

    return (
      <div style={{ backgroundColor: bg }} className={`${padYClass} px-6 sm:px-10`}>
        <div className="max-w-6xl mx-auto">
          <div className={sec.layout === 'centered' ? 'text-center max-w-2xl mx-auto mb-10' : 'max-w-2xl mb-10'}>
            {sec.badgeText && (
              <p className="text-xs font-semibold mb-2" style={{ color: theme.primaryColor }}>
                {sec.badgeText}
              </p>
            )}
            <h2
              style={{ fontFamily: theme.headingFont, color: theme.textColor }}
              className="text-2xl sm:text-3xl font-bold tracking-tight"
            >
              {sec.title}
            </h2>
            {sec.subtitle && (
              <p
                style={{ fontFamily: theme.bodyFont, color: theme.textColor }}
                className="mt-2.5 text-sm sm:text-base opacity-80"
              >
                {sec.subtitle}
              </p>
            )}
          </div>

          {sec.items.length > 0 && (
            <div className={`grid ${gridCols} gap-5`}>
              {sec.items.map((item) => (
                <div
                  key={item.id}
                  style={{
                    backgroundColor: isAltSurface ? theme.backgroundColor : theme.surfaceColor,
                  }}
                  className={`border border-slate-200/80 ${radiusClass} p-5 flex flex-col justify-between`}
                >
                  <div>
                    {item.imageUrl && (
                      <div className="mb-4 overflow-hidden rounded-lg bg-slate-100">
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-40 object-cover"
                        />
                      </div>
                    )}
                    {item.tag && (
                      <p
                        className="text-xs font-semibold mb-1.5"
                        style={{ color: theme.secondaryColor }}
                      >
                        {item.tag}
                      </p>
                    )}
                    <h3
                      style={{ fontFamily: theme.headingFont, color: theme.textColor }}
                      className="text-base font-bold"
                    >
                      {item.title}
                    </h3>
                    {item.subtitle && (
                      <p
                        style={{ color: theme.textColor }}
                        className="text-xs opacity-65 mt-0.5"
                      >
                        {item.subtitle}
                      </p>
                    )}
                    {item.metric && (
                      <p
                        className="text-2xl sm:text-3xl font-bold mt-2 tabular-nums"
                        style={{ color: theme.primaryColor }}
                      >
                        {item.metric}
                      </p>
                    )}
                    {item.price && (
                      <p
                        className="text-xl font-bold mt-2 tabular-nums"
                        style={{ color: theme.primaryColor }}
                      >
                        {item.price}
                      </p>
                    )}
                    <p
                      style={{ fontFamily: theme.bodyFont, color: theme.textColor }}
                      className="mt-2 text-sm opacity-80 leading-relaxed"
                    >
                      {item.description}
                    </p>
                  </div>

                  {item.ctaLabel && (
                    <div className="mt-4 pt-3 border-t border-slate-200/60">
                      <button
                        type="button"
                        style={{ color: theme.primaryColor }}
                        className="text-xs font-semibold hover:underline"
                      >
                        {item.ctaLabel} →
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {sec.buttons.length > 0 && (
            <div className={`mt-7 flex flex-wrap gap-3 ${sec.layout === 'centered' ? 'justify-center' : ''}`}>
              {sec.buttons.map((btn) => (
                <a
                  key={btn.id}
                  href={btn.href}
                  onClick={(e) => e.preventDefault()}
                  style={
                    btn.variant === 'primary'
                      ? { backgroundColor: theme.primaryColor, color: '#FFFFFF' }
                      : { borderColor: 'rgba(148,163,184,0.45)', color: theme.textColor }
                  }
                  className={`inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold ${radiusClass} border`}
                >
                  {btn.label}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div key={reloadNonce} className={`${widthClass} transition-all duration-200`}>
      <div
        style={{ backgroundColor: theme.backgroundColor, color: theme.textColor }}
        className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden shadow-sm"
      >
        {/* Preview Site Header */}
        <header
          style={{ backgroundColor: theme.backgroundColor }}
          className="border-b border-slate-200/70 px-6 sm:px-10 h-16 flex items-center justify-between gap-4"
        >
          <span
            style={{ fontFamily: theme.headingFont, color: theme.textColor }}
            className="font-bold text-base tracking-tight whitespace-nowrap shrink-0"
          >
            {website.brandName}
          </span>

          {viewport !== 'mobile' && (
            <nav className="flex items-center gap-6 overflow-x-auto">
              {website.navigation.map((nav) => (
                <a
                  key={nav.id}
                  href={nav.href}
                  onClick={(e) => e.preventDefault()}
                  style={{ fontFamily: theme.bodyFont, color: theme.textColor }}
                  className="text-xs font-medium opacity-75 hover:opacity-100 whitespace-nowrap shrink-0"
                >
                  {nav.label}
                </a>
              ))}
            </nav>
          )}

          <a
            href={website.headerCta.href}
            onClick={(e) => e.preventDefault()}
            style={{ backgroundColor: theme.primaryColor }}
            className={`px-3.5 py-1.5 text-xs font-semibold text-white ${radiusClass} whitespace-nowrap shrink-0`}
          >
            {website.headerCta.label}
          </a>
        </header>

        {/* Sections */}
        <main>
          {website.sections.length === 0 ? (
            <div className="py-20 px-6 text-center">
              <ImageIcon className="w-8 h-8 mx-auto text-slate-400 mb-3" />
              <p className="text-sm font-medium text-slate-600">
                No sections in this layout yet. Add a section from the editor or submit a prompt.
              </p>
            </div>
          ) : (
            website.sections.map((sec, idx) => {
              const isSelected = editMode && selectedSectionId === sec.id;
              return (
                <div
                  key={sec.id}
                  onClick={() => {
                    if (editMode && onSelectSection) {
                      onSelectSection(sec.id);
                    }
                  }}
                  className={`relative group ${
                    editMode ? 'cursor-pointer' : ''
                  } ${
                    isSelected
                      ? 'ring-2 ring-inset ring-[#0F3D6E]'
                      : editMode
                      ? 'hover:ring-1 hover:ring-inset hover:ring-[#0F3D6E]/50'
                      : ''
                  }`}
                >
                  {editMode && (
                    <div
                      className={`absolute top-2.5 right-3 z-10 flex items-center gap-1 rounded-lg border border-slate-200 bg-white/95 px-1.5 py-1 shadow-md transition-opacity ${
                        isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                      }`}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectSection?.(sec.id)}
                        title="Edit section"
                        className="p-1 text-slate-600 hover:text-[#0F3D6E] rounded"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onMoveSection?.(sec.id, 'up')}
                        disabled={idx === 0}
                        title="Move section up"
                        className="p-1 text-slate-600 hover:text-slate-900 disabled:opacity-30 rounded"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onMoveSection?.(sec.id, 'down')}
                        disabled={idx === website.sections.length - 1}
                        title="Move section down"
                        className="p-1 text-slate-600 hover:text-slate-900 disabled:opacity-30 rounded"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDuplicateSection?.(sec.id)}
                        title="Duplicate section"
                        className="p-1 text-slate-600 hover:text-slate-900 rounded"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteSection?.(sec.id)}
                        title="Remove section"
                        className="p-1 text-slate-500 hover:text-red-600 rounded"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                  {renderSectionContent(sec, idx)}
                </div>
              );
            })
          )}
        </main>

        {/* Preview Footer */}
        <footer
          style={{ backgroundColor: theme.surfaceColor, color: theme.textColor }}
          className="border-t border-slate-200/70 px-6 sm:px-10 py-10"
        >
          <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <p style={{ fontFamily: theme.headingFont }} className="font-bold text-sm">
                {website.brandName}
              </p>
              <p className="mt-2 text-xs opacity-75 leading-relaxed">{website.footer.description}</p>
              <p className="mt-3 text-xs opacity-60">{website.footer.copyright}</p>
            </div>
            {website.footer.columns.map((col, idx) => (
              <div key={idx}>
                <p className="text-xs font-semibold mb-2">{col.title}</p>
                <ul className="space-y-1.5">
                  {col.links.map((l, lIdx) => (
                    <li key={lIdx}>
                      <a
                        href={l.href}
                        onClick={(e) => e.preventDefault()}
                        className="text-xs opacity-75 hover:opacity-100"
                      >
                        {l.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </footer>
      </div>
    </div>
  );
};
