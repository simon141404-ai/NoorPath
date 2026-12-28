export type SalahPosture =
  | 'qiyam'
  | 'ruku'
  | 'qawmah'
  | 'sujud'
  | 'jalsa'
  | 'tashahhud'
  | 'salam';

/**
 * Clean, respectful geometric line-art SVG illustrations for Salah postures.
 * Uses NoorPath CSS variables so light ivory & deep emerald dark modes render crisply.
 * Intentionally minimalist and faceless in keeping with respectful Islamic educational design.
 */
export function renderSalahPostureSvg(posture: SalahPosture): string {
  const mat = `<path d="M12 104 L108 104" stroke="var(--np-border-strong)" stroke-width="2" stroke-linecap="round"/><path d="M18 104 L28 100 L96 100 L102 104" fill="var(--np-primary-soft)" stroke="var(--np-primary)" stroke-opacity="0.45" stroke-width="1.2"/><circle cx="94" cy="100" r="1.5" fill="var(--np-gold)"/>`;
  const strokeMain = 'var(--np-primary)';
  const strokeAccent = 'var(--np-gold)';

  let body = '';
  switch (posture) {
    case 'qiyam':
      body = `
        <circle cx="62" cy="24" r="7" fill="var(--np-gold-soft)" stroke="${strokeMain}" stroke-width="2.4"/>
        <path d="M62 32 L62 66" stroke="${strokeMain}" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M62 38 L52 49 L62 51" fill="none" stroke="${strokeAccent}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M62 66 L59 99 M62 66 L66 99" stroke="${strokeMain}" stroke-width="3" stroke-linecap="round"/>
        <path d="M55 99 L61 99 M63 99 L70 99" stroke="${strokeMain}" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M78 36 L86 36 L82 29" fill="none" stroke="${strokeAccent}" stroke-width="1.4" stroke-opacity="0.7" stroke-linecap="round" stroke-linejoin="round"/>
      `;
      break;
    case 'ruku':
      body = `
        <circle cx="80" cy="48" r="6.8" fill="var(--np-gold-soft)" stroke="${strokeMain}" stroke-width="2.4"/>
        <path d="M46 48 L72 48" stroke="${strokeMain}" stroke-width="3.4" stroke-linecap="round"/>
        <path d="M46 48 L45 99 M48 50 L49 99" stroke="${strokeMain}" stroke-width="3" stroke-linecap="round"/>
        <path d="M66 49 L50 72" stroke="${strokeAccent}" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M41 99 L54 99" stroke="${strokeMain}" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M48 39 L74 39" stroke="${strokeAccent}" stroke-width="1.3" stroke-dasharray="3 3" stroke-opacity="0.7"/>
      `;
      break;
    case 'qawmah':
      body = `
        <circle cx="60" cy="23" r="7" fill="var(--np-gold-soft)" stroke="${strokeMain}" stroke-width="2.4"/>
        <path d="M60 31 L60 66" stroke="${strokeMain}" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M58 37 L53 60 M62 37 L67 60" stroke="${strokeAccent}" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M59 66 L57 99 M61 66 L64 99" stroke="${strokeMain}" stroke-width="3" stroke-linecap="round"/>
        <path d="M53 99 L68 99" stroke="${strokeMain}" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M36 46 L42 36 L48 46" fill="none" stroke="${strokeAccent}" stroke-width="1.6" stroke-opacity="0.85" stroke-linecap="round" stroke-linejoin="round"/>
      `;
      break;
    case 'sujud':
      body = `
        <circle cx="84" cy="91" r="6.2" fill="var(--np-gold-soft)" stroke="${strokeMain}" stroke-width="2.4"/>
        <path d="M42 71 C54 64, 68 78, 79 88" fill="none" stroke="${strokeMain}" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M42 71 L38 98" stroke="${strokeMain}" stroke-width="3" stroke-linecap="round"/>
        <path d="M24 98 L38 98" stroke="${strokeMain}" stroke-width="2.8" stroke-linecap="round"/>
        <path d="M70 81 L75 97 L84 97" fill="none" stroke="${strokeAccent}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="89" cy="97.5" r="2" fill="${strokeAccent}"/>
      `;
      break;
    case 'jalsa':
      body = `
        <circle cx="56" cy="40" r="6.8" fill="var(--np-gold-soft)" stroke="${strokeMain}" stroke-width="2.4"/>
        <path d="M56 48 L52 84" stroke="${strokeMain}" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M54 55 L64 73 L74 79" fill="none" stroke="${strokeAccent}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M52 84 L74 84 L62 98 L36 98" fill="none" stroke="${strokeMain}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M36 98 L32 90" stroke="${strokeMain}" stroke-width="2.4" stroke-linecap="round"/>
      `;
      break;
    case 'tashahhud':
      body = `
        <circle cx="55" cy="40" r="6.8" fill="var(--np-gold-soft)" stroke="${strokeMain}" stroke-width="2.4"/>
        <path d="M55 48 L52 84" stroke="${strokeMain}" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M54 55 L63 72 L75 78" fill="none" stroke="${strokeAccent}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M75 78 L80 73" stroke="${strokeAccent}" stroke-width="2" stroke-linecap="round"/>
        <path d="M52 84 L74 84 L62 98 L36 98" fill="none" stroke="${strokeMain}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M36 98 L32 90" stroke="${strokeMain}" stroke-width="2.4" stroke-linecap="round"/>
      `;
      break;
    case 'salam':
      body = `
        <circle cx="56" cy="40" r="6.8" fill="var(--np-gold-soft)" stroke="${strokeMain}" stroke-width="2.4"/>
        <path d="M56 48 L52 84" stroke="${strokeMain}" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M54 55 L64 73 L74 79" fill="none" stroke="${strokeAccent}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M52 84 L74 84 L62 98 L36 98" fill="none" stroke="${strokeMain}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M40 36 L31 36 M35 32 L31 36 L35 40" fill="none" stroke="${strokeAccent}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M72 36 L81 36 M77 32 L81 36 L77 40" fill="none" stroke="${strokeAccent}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      `;
      break;
  }

  return `<svg viewBox="0 0 120 112" class="w-28 h-26 sm:w-32 sm:h-28 shrink-0" role="img" aria-label="${posture}">
    <rect x="4" y="4" width="112" height="104" rx="14" fill="var(--np-surface-soft)" stroke="var(--np-border)"/>
    ${mat}
    ${body}
  </svg>`;
}

export function renderWuduFlowSvg(): string {
  const steps = [
    { num: '১', label: 'নিয়ত ও হাত', fard: false },
    { num: '২', label: 'কুলি করা', fard: false },
    { num: '৩', label: 'নাকে পানি', fard: false },
    { num: '৪', label: 'মুখমণ্ডল*', fard: true },
    { num: '৫', label: 'কনুইসহ হাত*', fard: true },
    { num: '৬', label: 'মাথা মাসেহ*', fard: true },
    { num: '৭', label: 'কান মাসেহ', fard: false },
    { num: '৮', label: 'টাখনুসহ পা*', fard: true },
  ];
  return `<div class="rounded-2xl border border-[var(--np-border)] bg-[var(--np-surface-soft)] p-4">
    <p class="text-xs font-semibold text-[var(--np-primary)] mb-3">অজুর ধারাবাহিক ধাপচিত্র (* চিহ্নিত ৪টি ফরজ)</p>
    <div class="grid grid-cols-4 sm:grid-cols-8 gap-2">
      ${steps
        .map(
          (s, idx) => `<div class="relative flex flex-col items-center text-center p-2 rounded-xl border ${s.fard ? 'border-[var(--np-primary)]/40 bg-[var(--np-primary-soft)]' : 'border-[var(--np-border)] bg-[var(--np-surface)]'}">
            <span class="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${s.fard ? 'bg-[var(--np-primary)] text-[var(--np-primary-text)]' : 'bg-[var(--np-surface-soft)] text-[var(--np-text-secondary)] border border-[var(--np-border)]'}">${s.num}</span>
            <span class="text-[11px] leading-tight mt-1.5 font-medium text-[var(--np-text)]">${s.label}</span>
            ${idx < steps.length - 1 ? `<span class="hidden sm:block absolute -right-1.5 top-4 text-[var(--np-gold)] text-xs font-bold">→</span>` : ''}
          </div>`
        )
        .join('')}
    </div>
  </div>`;
}

export function renderHajjFlowSvg(): string {
  const nodes = [
    { day: '৮ জিলহজ', title: 'ইহরাম ও মিনা', sub: 'জোহর থেকে ফজর' },
    { day: '৯ জিলহজ', title: 'আরাফাহ (ফরজ)', sub: 'ওকুফে আরাফাহ' },
    { day: '৯ রাত', title: 'মুজদালিফা', sub: 'মাগরিব-এশা ও পাথর' },
    { day: '১০ জিলহজ', title: 'রামি, কুরবানি, হলক', sub: 'বড় জামারাহ' },
    { day: '১০–১২', title: 'তাওয়াফে জিয়ারাহ', sub: 'সাফা-মারওয়া সাঈ' },
    { day: '১১–১৩', title: 'মিনায় রাত্রি ও রামি', sub: 'বিদায়ী তাওয়াফ' },
  ];
  return `<div class="np-surface rounded-2xl p-4 sm:p-5">
    <p class="text-xs font-semibold text-[var(--np-gold)] mb-3">হজের মূল ধারাবাহিক রুকন ও দিনপঞ্জি</p>
    <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
      ${nodes
        .map(
          (n, idx) => `<div class="relative rounded-xl border border-[var(--np-border)] bg-[var(--np-surface-soft)] p-3 text-center">
            <span class="inline-block text-[10px] font-semibold px-2 py-0.5 rounded bg-[var(--np-primary)] text-[var(--np-primary-text)] mb-1.5">${n.day}</span>
            <p class="text-xs font-bold text-[var(--np-text)] leading-snug">${n.title}</p>
            <p class="text-[11px] text-[var(--np-text-muted)] mt-0.5">${n.sub}</p>
            ${idx < nodes.length - 1 ? `<span class="hidden lg:block absolute -right-2 top-1/2 -translate-y-1/2 text-[var(--np-gold)] font-bold text-xs">→</span>` : ''}
          </div>`
        )
        .join('')}
    </div>
  </div>`;
}
