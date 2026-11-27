import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Monitor,
  Play,
  RotateCcw,
  Smartphone,
  Tablet,
  X,
} from 'lucide-react';
import { ViewportMode } from '../../types';
import { MultiScreenItem, ScreenConnection } from '../../types/multiScreen';

interface PrototypePlayerModalProps {
  open: boolean;
  onClose: () => void;
  projectName: string;
  screens: MultiScreenItem[];
  connections: ScreenConnection[];
  entryScreenId: string;
}

export const PrototypePlayerModal: React.FC<PrototypePlayerModalProps> = ({
  open,
  onClose,
  projectName,
  screens,
  connections,
  entryScreenId,
}) => {
  const [trail, setTrail] = useState<string[]>([entryScreenId || screens[0]?.id || '']);
  const [viewport, setViewport] = useState<ViewportMode>('desktop');
  const [formNotice, setFormNotice] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setTrail([entryScreenId || screens[0]?.id || '']);
      setFormNotice(null);
    }
  }, [open, entryScreenId, screens]);

  if (!open || screens.length === 0) return null;

  const currentId = trail[trail.length - 1] || screens[0].id;
  const currentScreen = screens.find((s) => s.id === currentId) || screens[0];
  const outgoing = connections.filter((c) => c.fromScreenId === currentScreen.id);
  const screenById = new Map(screens.map((s) => [s.id, s]));

  const navigateToScreen = (targetId: string) => {
    if (!screenById.has(targetId)) return;
    setFormNotice(null);
    setTrail((prev) => [...prev, targetId]);
  };

  const resolveInteraction = (label: string, href: string): string | null => {
    const connByLabel = outgoing.find(
      (c) => c.triggerLabel.toLowerCase() === label.toLowerCase()
    );
    if (connByLabel) return connByLabel.toScreenId;

    const cleanHref = href.replace(/^#/, '').toLowerCase();
    const byScreenName = screens.find(
      (s) =>
        s.name.toLowerCase() === label.toLowerCase() ||
        s.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') === cleanHref
    );
    if (byScreenName) return byScreenName.id;

    if (outgoing[0]) return outgoing[0].toScreenId;
    return null;
  };

  const frameWidth =
    viewport === 'mobile' ? 'max-w-[390px]' : viewport === 'tablet' ? 'max-w-[780px]' : 'max-w-5xl';

  const { website } = currentScreen;
  const { theme } = website;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex flex-col">
      {/* Prototype Player Top Bar */}
      <div className="px-4 sm:px-6 py-3 bg-slate-900 border-b border-slate-800 text-white flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#15803D] text-xs font-semibold shrink-0">
            <Play className="w-3 h-3" />
            Prototype Player
          </span>
          <div className="min-w-0">
            <p className="text-xs font-bold truncate">{projectName}</p>
            <p className="text-[11px] text-slate-400 truncate">
              {trail
                .map((id) => screenById.get(id)?.name || 'Screen')
                .slice(-4)
                .join(' → ')}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={trail.length <= 1}
            onClick={() => setTrail((prev) => prev.slice(0, -1))}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-700 text-xs font-medium text-slate-200 disabled:opacity-40 hover:bg-slate-800"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back
          </button>
          <button
            type="button"
            onClick={() => setTrail([entryScreenId || screens[0].id])}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-700 text-xs font-medium text-slate-200 hover:bg-slate-800"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Restart
          </button>

          <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-800">
            {(
              [
                ['desktop', Monitor],
                ['tablet', Tablet],
                ['mobile', Smartphone],
              ] as const
            ).map(([mode, Icon]) => (
              <button
                key={mode}
                type="button"
                onClick={() => setViewport(mode)}
                className={`p-1.5 rounded-md ${
                  viewport === mode ? 'bg-[#0F3D6E] text-white' : 'text-slate-400 hover:text-white'
                }`}
                aria-label={`${mode} frame`}
              >
                <Icon className="w-3.5 h-3.5" />
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold"
          >
            <X className="w-3.5 h-3.5" />
            Exit
          </button>
        </div>
      </div>

      {/* Outgoing Flow Links Strip */}
      <div className="px-4 sm:px-6 py-2 bg-slate-900/80 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-slate-400">Active Screen:</span>
          <span className="font-semibold text-white">{currentScreen.name}</span>
          {outgoing.length > 0 && (
            <>
              <span className="text-slate-600">|</span>
              <span className="text-slate-400">Wired Flows:</span>
              {outgoing.map((conn) => (
                <button
                  key={conn.id}
                  type="button"
                  onClick={() => navigateToScreen(conn.toScreenId)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-800 hover:bg-[#0F3D6E] text-xs font-medium text-slate-200 transition-colors"
                >
                  <span>{conn.triggerLabel}</span>
                  <ArrowRight className="w-3 h-3" />
                  <span>{screenById.get(conn.toScreenId)?.name}</span>
                </button>
              ))}
            </>
          )}
        </div>

        <select
          value={currentScreen.id}
          onChange={(e) => navigateToScreen(e.target.value)}
          className="px-2.5 py-1 rounded-md bg-slate-800 border border-slate-700 text-xs text-white"
        >
          {screens.map((s) => (
            <option key={s.id} value={s.id}>
              Jump to: {s.name}
            </option>
          ))}
        </select>
      </div>

      {/* Interactive Screen Frame */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-8 flex justify-center items-start">
        <div
          className={`w-full ${frameWidth} rounded-2xl overflow-hidden shadow-2xl border border-slate-700 transition-all`}
          style={{
            backgroundColor: theme.backgroundColor,
            color: theme.textColor,
            fontFamily: theme.bodyFont,
          }}
        >
          {/* Interactive Header */}
          <header
            className="px-6 py-4 border-b flex flex-wrap items-center justify-between gap-4"
            style={{
              backgroundColor: theme.surfaceColor,
              borderColor: 'rgba(148,163,184,0.25)',
            }}
          >
            <span className="font-bold text-base" style={{ fontFamily: theme.headingFont }}>
              {website.brandName}
            </span>

            {viewport !== 'mobile' && (
              <nav className="flex flex-wrap items-center gap-4 text-xs font-medium">
                {website.navigation.map((nav) => (
                  <button
                    key={nav.id}
                    type="button"
                    onClick={() => {
                      const target = resolveInteraction(nav.label, nav.href);
                      if (target) navigateToScreen(target);
                    }}
                    className="opacity-80 hover:opacity-100 underline-offset-4 hover:underline"
                  >
                    {nav.label}
                  </button>
                ))}
              </nav>
            )}

            <button
              type="button"
              onClick={() => {
                const target = resolveInteraction(website.headerCta.label, website.headerCta.href);
                if (target) navigateToScreen(target);
              }}
              className="px-4 py-2 rounded-lg text-xs font-semibold text-white"
              style={{ backgroundColor: theme.primaryColor }}
            >
              {website.headerCta.label}
            </button>
          </header>

          {/* Interactive Sections */}
          <main className="divide-y" style={{ borderColor: 'rgba(148,163,184,0.18)' }}>
            {website.sections.map((sec) => (
              <section key={sec.id} className="px-6 sm:px-10 py-10">
                {sec.badgeText && (
                  <p className="text-xs font-semibold mb-2" style={{ color: theme.primaryColor }}>
                    {sec.badgeText}
                  </p>
                )}
                <h2
                  className="text-2xl sm:text-3xl font-bold tracking-tight"
                  style={{ fontFamily: theme.headingFont }}
                >
                  {sec.title}
                </h2>
                <p className="mt-2 text-sm opacity-80 max-w-2xl">{sec.subtitle}</p>

                {sec.buttons.length > 0 && (
                  <div className="mt-5 flex flex-wrap gap-3">
                    {sec.buttons.map((btn) => (
                      <button
                        key={btn.id}
                        type="button"
                        onClick={() => {
                          const target = resolveInteraction(btn.label, btn.href);
                          if (target) navigateToScreen(target);
                        }}
                        className="px-4 py-2.5 rounded-lg text-xs font-semibold transition-opacity hover:opacity-90"
                        style={
                          btn.variant === 'primary'
                            ? { backgroundColor: theme.primaryColor, color: '#ffffff' }
                            : {
                                border: '1px solid rgba(148,163,184,0.45)',
                                color: theme.textColor,
                              }
                        }
                      >
                        {btn.label}
                      </button>
                    ))}
                  </div>
                )}

                {sec.type === 'form' && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const formConn =
                        outgoing.find((c) => c.triggerType === 'form') || outgoing[0];
                      if (formConn) {
                        navigateToScreen(formConn.toScreenId);
                      } else {
                        setFormNotice('Form submitted inside prototype preview.');
                      }
                    }}
                    className="mt-6 max-w-md rounded-xl border p-5 space-y-3"
                    style={{
                      backgroundColor: theme.surfaceColor,
                      borderColor: 'rgba(148,163,184,0.28)',
                    }}
                  >
                    {(sec.formFields || []).map((f) => (
                      <label key={f.id} className="block text-xs font-semibold space-y-1">
                        <span>{f.label}</span>
                        {f.type === 'textarea' ? (
                          <textarea
                            rows={2}
                            placeholder={f.placeholder}
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900 bg-white text-xs"
                          />
                        ) : (
                          <input
                            type={f.type}
                            placeholder={f.placeholder}
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900 bg-white text-xs"
                          />
                        )}
                      </label>
                    ))}
                    <button
                      type="submit"
                      className="w-full py-2.5 px-4 rounded-lg text-xs font-semibold text-white"
                      style={{ backgroundColor: theme.primaryColor }}
                    >
                      {sec.buttons[0]?.label || 'Submit'}
                    </button>
                    {formNotice && (
                      <p className="text-xs font-semibold text-[#15803D]">{formNotice}</p>
                    )}
                  </form>
                )}

                {sec.items.length > 0 && (
                  <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {sec.items.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-xl border p-4 flex flex-col justify-between"
                        style={{
                          backgroundColor: theme.surfaceColor,
                          borderColor: 'rgba(148,163,184,0.25)',
                        }}
                      >
                        <div>
                          {item.tag && (
                            <p className="text-[11px] font-semibold opacity-70 mb-1">{item.tag}</p>
                          )}
                          <h3 className="font-bold text-sm">{item.title}</h3>
                          {item.metric && (
                            <p
                              className="mt-1.5 text-xl font-bold tabular-nums"
                              style={{ color: theme.primaryColor }}
                            >
                              {item.metric}
                            </p>
                          )}
                          {item.price && (
                            <p
                              className="mt-1.5 text-lg font-bold tabular-nums"
                              style={{ color: theme.primaryColor }}
                            >
                              {item.price}
                            </p>
                          )}
                          <p className="mt-1 text-xs opacity-80">{item.description}</p>
                        </div>
                        {item.ctaLabel && (
                          <button
                            type="button"
                            onClick={() => {
                              const target = resolveInteraction(item.ctaLabel!, `#${slugifyLabel(item.title)}`);
                              if (target) navigateToScreen(target);
                            }}
                            className="mt-3 text-left text-xs font-semibold underline"
                            style={{ color: theme.primaryColor }}
                          >
                            {item.ctaLabel} →
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>
            ))}
          </main>
        </div>
      </div>
    </div>
  );
};

function slugifyLabel(val: string): string {
  return val.toLowerCase().replace(/[^a-z0-9]+/g, '-');
}
