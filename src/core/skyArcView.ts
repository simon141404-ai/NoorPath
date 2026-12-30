import { escapeHtml, t } from './i18n';
import { formatClock, type ArcMarkerId, type ArcState, type SkyMode } from './skyArc';
import type { Language } from '../types';

/** Point on the quadratic Bézier used for the arc (M 30 85 Q 160 -15 290 85). */
export function arcPoint(progress: number): { x: number; y: number } {
  const clamped = Math.min(1, Math.max(0, progress));
  const mt = 1 - clamped;
  return {
    x: mt * mt * 30 + 2 * mt * clamped * 160 + clamped * clamped * 290,
    y: mt * mt * 85 + 2 * mt * clamped * -15 + clamped * clamped * 85,
  };
}

const ARC_LABELS: Record<ArcMarkerId, { bn: string; en: string }> = {
  dhuhr: { bn: 'যোহর', en: 'Dhuhr' },
  asr: { bn: 'আসর', en: 'Asr' },
  isha: { bn: 'এশা', en: 'Isha' },
  lastThird: { bn: 'শেষ তৃতীয়াংশ', en: 'Last third' },
};

function arcMarkers(state: ArcState, lang: Language): string {
  return state.markers
    .map(({ id, progress }) => {
      const { x, y } = arcPoint(progress);
      const label = ARC_LABELS[id];
      const size = id === 'lastThird' ? 7.5 : 8.5;
      return `<g data-arc-marker="${id}">
              <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.5" fill="#FFFFFF" stroke="rgba(8,28,20,0.35)" stroke-width="0.6" />
              <text x="${x.toFixed(1)}" y="${(y + 12).toFixed(1)}" text-anchor="middle" font-size="${size}" font-weight="600" fill="rgba(255,255,255,0.92)">${escapeHtml(t(lang, label.bn, label.en))}</text>
            </g>`;
    })
    .join('');
}

function arcIcon(mode: SkyMode): string {
  const glow = mode === 'day' ? 'url(#np-sun-glow-grad)' : 'url(#np-moon-glow-grad)';
  const body =
    mode === 'day'
      ? '<circle r="7.5" fill="#FFD666" stroke="#FFF4D1" stroke-width="1.5" />'
      : '<path d="M 0 -8 A 8 8 0 1 0 0 8 A 6.6 6.6 0 1 1 0 -8 Z" fill="#EAF2FF" stroke="#D7E6FF" stroke-width="0.8" />';
  return `<circle r="18" fill="${glow}" /><g data-arc-body>${body}</g>`;
}

/** Whole arc: rebuilt whenever the day/night window or the prayer schedule changes. */
export function arcSvg(state: ArcState, lang: Language, use24h: boolean): string {
  const startLabel = state.mode === 'day' ? { bn: 'সূর্যোদয়', en: 'Sunrise' } : { bn: 'মাগরিব', en: 'Maghrib' };
  const endLabel = state.mode === 'day' ? { bn: 'সূর্যাস্ত', en: 'Sunset' } : { bn: 'ফজর', en: 'Fajr' };
  const { x, y } = arcPoint(state.progress);
  const iconX = x.toFixed(1);
  const iconY = y.toFixed(1);
  const title = state.mode === 'day' ? t(lang, 'সূর্যের গতিপথ', 'Sun path') : t(lang, 'চাঁদের গতিপথ', 'Moon path');

  return `<defs>
              <radialGradient id="np-sun-glow-grad">
                <stop offset="0%" stop-color="#FFD666" stop-opacity="0.55" />
                <stop offset="55%" stop-color="#FFC24D" stop-opacity="0.2" />
                <stop offset="100%" stop-color="#FFC24D" stop-opacity="0" />
              </radialGradient>
              <radialGradient id="np-moon-glow-grad">
                <stop offset="0%" stop-color="#DCE9FF" stop-opacity="0.5" />
                <stop offset="55%" stop-color="#B9D2F5" stop-opacity="0.18" />
                <stop offset="100%" stop-color="#B9D2F5" stop-opacity="0" />
              </radialGradient>
            </defs>
            <path d="M 30 85 Q 160 -15 290 85" fill="none" stroke="rgba(255,255,255,0.35)" stroke-width="2" stroke-dasharray="5 5" stroke-linecap="round" />
            <line x1="12" y1="85" x2="308" y2="85" stroke="rgba(255,255,255,0.45)" stroke-width="1.5" stroke-linecap="round" />
            <g id="np-arc-markers">${arcMarkers(state, lang)}</g>
            <line id="np-arc-drop" x1="${iconX}" y1="${iconY}" x2="${iconX}" y2="85" stroke="rgba(255,255,255,0.28)" stroke-width="1" stroke-dasharray="3 3" stroke-linecap="round" />
            <g id="np-arc-icon" transform="translate(${iconX} ${iconY})">${arcIcon(state.mode)}</g>
            <text id="np-arc-start-label" x="30" y="108" text-anchor="middle" class="np-sun-label" fill="rgba(255,255,255,0.85)" font-size="10">${escapeHtml(t(lang, startLabel.bn, startLabel.en))}</text>
            <text id="np-arc-end-label" x="290" y="108" text-anchor="middle" class="np-sun-label" fill="rgba(255,255,255,0.85)" font-size="10">${escapeHtml(t(lang, endLabel.bn, endLabel.en))}</text>
            <text id="np-arc-start-time" x="30" y="99" text-anchor="middle" fill="rgba(255,255,255,0.65)" font-size="8.5">${escapeHtml(formatClock(state.startMins, lang, use24h))}</text>
            <text id="np-arc-end-time" x="290" y="99" text-anchor="middle" fill="rgba(255,255,255,0.65)" font-size="8.5">${escapeHtml(formatClock(state.endMins, lang, use24h))}</text>
            <title>${escapeHtml(title)}</title>`;
}
