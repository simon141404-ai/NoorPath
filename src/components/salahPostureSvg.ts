import type { SalahPostureKey } from '../types';

/**
 * Clean, respectful, architectural line-art SVG diagrams depicting Hanafi Salah postures.
 * No facial features are drawn. Supports both light & dark modes via CSS custom properties.
 */
export function renderSalahPostureSvg(
  posture: SalahPostureKey,
  gender: 'male' | 'female'
): string {
  const isFemale = gender === 'female';
  const strokePrimary = 'var(--np-primary)';
  const accentGold = 'var(--np-gold)';
  const garmentFill = isFemale ? 'var(--np-primary-soft)' : 'var(--np-surface-soft)';
  const matColor = 'var(--np-border-strong)';
  const textColor = 'var(--np-text-muted)';

  const baseFrame = `
    <line x1="22" y1="176" x2="218" y2="176" stroke="${matColor}" stroke-width="2" stroke-linecap="round"/>
    <line x1="196" y1="176" x2="208" y2="176" stroke="${accentGold}" stroke-width="3" stroke-linecap="round"/>
    <text x="196" y="191" font-size="9" fill="${textColor}" text-anchor="middle">কিবলা →</text>
  `;

  let bodySvg = '';
  let captionSvg = '';

  switch (posture) {
    case 'takbir':
      bodySvg = isFemale
        ? `
          <circle cx="118" cy="40" r="11" fill="${garmentFill}" stroke="${strokePrimary}" stroke-width="2.2"/>
          <path d="M107 40 Q100 66 96 174 L140 174 Q138 72 129 40 Z" fill="${garmentFill}" stroke="${strokePrimary}" stroke-width="2.2" stroke-linejoin="round"/>
          <path d="M126 62 L144 68 L142 56" fill="none" stroke="${accentGold}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="142" cy="54" r="3" fill="${accentGold}"/>
          <line x1="149" y1="54" x2="176" y2="54" stroke="${accentGold}" stroke-width="1" stroke-dasharray="3 2"/>
          <text x="180" y="57" font-size="9" fill="${strokePrimary}" font-weight="600">কাঁধ/বুক</text>
        `
        : `
          <circle cx="118" cy="38" r="10.5" fill="${garmentFill}" stroke="${strokePrimary}" stroke-width="2.2"/>
          <path d="M112 49 L124 49 L127 110 L109 110 Z" fill="${garmentFill}" stroke="${strokePrimary}" stroke-width="2.2" stroke-linejoin="round"/>
          <line x1="112" y1="110" x2="112" y2="174" stroke="${strokePrimary}" stroke-width="4" stroke-linecap="round"/>
          <line x1="124" y1="110" x2="124" y2="174" stroke="${strokePrimary}" stroke-width="4" stroke-linecap="round"/>
          <line x1="112" y1="174" x2="121" y2="174" stroke="${strokePrimary}" stroke-width="3.5" stroke-linecap="round"/>
          <line x1="124" y1="174" x2="133" y2="174" stroke="${strokePrimary}" stroke-width="3.5" stroke-linecap="round"/>
          <path d="M124 58 L142 58 L138 40" fill="none" stroke="${accentGold}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="138" cy="39" r="3" fill="${accentGold}"/>
          <line x1="145" y1="39" x2="174" y2="39" stroke="${accentGold}" stroke-width="1" stroke-dasharray="3 2"/>
          <text x="178" y="42" font-size="9" fill="${strokePrimary}" font-weight="600">কানের লতি</text>
        `;
      captionSvg = isFemale ? 'হাত কাঁধ বা বুক বরাবর (চাদরের ভেতর)' : 'হাত কানের লতি বরাবর তোলা';
      break;

    case 'qiyam':
      bodySvg = isFemale
        ? `
          <circle cx="118" cy="38" r="11" fill="${garmentFill}" stroke="${strokePrimary}" stroke-width="2.2"/>
          <path d="M107 38 Q101 70 100 174 L136 174 Q136 74 129 38 Z" fill="${garmentFill}" stroke="${strokePrimary}" stroke-width="2.2" stroke-linejoin="round"/>
          <path d="M122 58 L134 73 L114 75" fill="none" stroke="${accentGold}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="117" cy="74" r="3.5" fill="${accentGold}"/>
          <line x1="140" y1="74" x2="172" y2="74" stroke="${accentGold}" stroke-width="1" stroke-dasharray="3 2"/>
          <text x="176" y="77" font-size="9" fill="${strokePrimary}" font-weight="600">বুকের ওপর</text>
        `
        : `
          <circle cx="118" cy="38" r="10.5" fill="${garmentFill}" stroke="${strokePrimary}" stroke-width="2.2"/>
          <path d="M111 49 L125 49 L127 110 L109 110 Z" fill="${garmentFill}" stroke="${strokePrimary}" stroke-width="2.2" stroke-linejoin="round"/>
          <line x1="112" y1="110" x2="112" y2="174" stroke="${strokePrimary}" stroke-width="4" stroke-linecap="round"/>
          <line x1="125" y1="110" x2="125" y2="174" stroke="${strokePrimary}" stroke-width="4" stroke-linecap="round"/>
          <line x1="112" y1="174" x2="121" y2="174" stroke="${strokePrimary}" stroke-width="3.5" stroke-linecap="round"/>
          <line x1="125" y1="174" x2="134" y2="174" stroke="${strokePrimary}" stroke-width="3.5" stroke-linecap="round"/>
          <path d="M122 58 L134 88 L119 99" fill="none" stroke="${accentGold}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="120" cy="99" r="3.5" fill="${accentGold}"/>
          <line x1="138" y1="99" x2="170" y2="99" stroke="${accentGold}" stroke-width="1" stroke-dasharray="3 2"/>
          <text x="174" y="102" font-size="9" fill="${strokePrimary}" font-weight="600">নাভির নিচে</text>
        `;
      captionSvg = isFemale ? 'হাত বুকের ওপর, দুই পা মিলিয়ে' : 'হাত নাভির নিচে, পায়ে ৪ আঙুল ফাঁক';
      break;

    case 'ruku':
      bodySvg = isFemale
        ? `
          <path d="M84 174 L94 114 L108 114 L102 174 Z" fill="${garmentFill}" stroke="${strokePrimary}" stroke-width="2" opacity="0.5"/>
          <line x1="92" y1="114" x2="96" y2="174" stroke="${strokePrimary}" stroke-width="4.5" stroke-linecap="round"/>
          <line x1="96" y1="174" x2="108" y2="174" stroke="${strokePrimary}" stroke-width="3.5" stroke-linecap="round"/>
          <path d="M90 114 Q112 88 136 78" fill="none" stroke="${strokePrimary}" stroke-width="11" stroke-linecap="round"/>
          <circle cx="147" cy="75" r="10" fill="${garmentFill}" stroke="${strokePrimary}" stroke-width="2.2"/>
          <path d="M126 87 L108 130 L102 136" fill="none" stroke="${accentGold}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="102" cy="136" r="3" fill="${accentGold}"/>
        `
        : `
          <line x1="86" y1="100" x2="86" y2="174" stroke="${strokePrimary}" stroke-width="5" stroke-linecap="round"/>
          <line x1="86" y1="174" x2="99" y2="174" stroke="${strokePrimary}" stroke-width="3.5" stroke-linecap="round"/>
          <line x1="84" y1="98" x2="148" y2="98" stroke="${strokePrimary}" stroke-width="11" stroke-linecap="round"/>
          <circle cx="161" cy="98" r="10" fill="${garmentFill}" stroke="${strokePrimary}" stroke-width="2.2"/>
          <path d="M86 85 L100 85 L100 98" fill="none" stroke="${accentGold}" stroke-width="1.2" stroke-dasharray="2 2"/>
          <line x1="138" y1="102" x2="95" y2="136" stroke="${accentGold}" stroke-width="3" stroke-linecap="round"/>
          <circle cx="91" cy="138" r="3.5" fill="${accentGold}"/>
          <line x1="78" y1="74" x2="162" y2="74" stroke="${accentGold}" stroke-width="1" stroke-dasharray="3 2"/>
          <text x="120" y="69" font-size="9" fill="${strokePrimary}" text-anchor="middle" font-weight="600">পিঠ ও মাথা সমান্তরাল</text>
        `;
      captionSvg = isFemale ? 'সামান্য ঝুঁকে হাঁটু স্পর্শ করা' : 'পিঠ সোজা (৯০°), হাঁটু শক্ত করে ধরা';
      break;

    case 'qaumah':
      bodySvg = isFemale
        ? `
          <circle cx="118" cy="38" r="11" fill="${garmentFill}" stroke="${strokePrimary}" stroke-width="2.2"/>
          <path d="M107 38 Q101 70 100 174 L136 174 Q136 74 129 38 Z" fill="${garmentFill}" stroke="${strokePrimary}" stroke-width="2.2" stroke-linejoin="round"/>
          <line x1="118" y1="62" x2="118" y2="108" stroke="${accentGold}" stroke-width="2.4" stroke-linecap="round"/>
          <path d="M150 56 L150 112" stroke="${accentGold}" stroke-width="1.2" stroke-dasharray="3 2"/>
          <text x="160" y="84" font-size="9" fill="${strokePrimary}" font-weight="600">স্থির হয়ে</text>
          <text x="160" y="96" font-size="9" fill="${strokePrimary}" font-weight="600">দাঁড়ানো</text>
        `
        : `
          <circle cx="118" cy="38" r="10.5" fill="${garmentFill}" stroke="${strokePrimary}" stroke-width="2.2"/>
          <path d="M111 49 L125 49 L127 110 L109 110 Z" fill="${garmentFill}" stroke="${strokePrimary}" stroke-width="2.2" stroke-linejoin="round"/>
          <line x1="112" y1="110" x2="112" y2="174" stroke="${strokePrimary}" stroke-width="4" stroke-linecap="round"/>
          <line x1="125" y1="110" x2="125" y2="174" stroke="${strokePrimary}" stroke-width="4" stroke-linecap="round"/>
          <line x1="112" y1="174" x2="121" y2="174" stroke="${strokePrimary}" stroke-width="3.5" stroke-linecap="round"/>
          <line x1="125" y1="174" x2="134" y2="174" stroke="${strokePrimary}" stroke-width="3.5" stroke-linecap="round"/>
          <line x1="127" y1="56" x2="129" y2="105" stroke="${accentGold}" stroke-width="2.6" stroke-linecap="round"/>
          <text x="150" y="88" font-size="9" fill="${strokePrimary}" font-weight="600">হাত ছেড়ে সোজা</text>
        `;
      captionSvg = 'রুকু থেকে সোজা ও প্রশান্ত হয়ে দাঁড়ানো';
      break;

    case 'sajdah':
      bodySvg = isFemale
        ? `
          <path d="M52 174 L92 174 L132 140 Q146 138 158 154 L164 170 L52 174 Z" fill="${garmentFill}" stroke="${strokePrimary}" stroke-width="2" stroke-linejoin="round"/>
          <path d="M74 166 Q104 128 150 144" fill="none" stroke="${strokePrimary}" stroke-width="11" stroke-linecap="round"/>
          <circle cx="163" cy="162" r="9.5" fill="${garmentFill}" stroke="${strokePrimary}" stroke-width="2.2"/>
          <line x1="138" y1="153" x2="138" y2="172" stroke="${accentGold}" stroke-width="2.8" stroke-linecap="round"/>
          <line x1="138" y1="172" x2="154" y2="172" stroke="${accentGold}" stroke-width="3" stroke-linecap="round"/>
          <text x="118" y="114" font-size="9" fill="${strokePrimary}" text-anchor="middle" font-weight="600">জড়সড় হয়ে, কনুই মাটিতে</text>
        `
        : `
          <path d="M60 174 L60 156 L92 168 L108 168" fill="none" stroke="${strokePrimary}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
          <line x1="92" y1="130" x2="154" y2="152" stroke="${strokePrimary}" stroke-width="11" stroke-linecap="round"/>
          <circle cx="164" cy="163" r="9.5" fill="${garmentFill}" stroke="${strokePrimary}" stroke-width="2.2"/>
          <line x1="92" y1="130" x2="94" y2="170" stroke="${strokePrimary}" stroke-width="5.5" stroke-linecap="round"/>
          <path d="M144 150 L154 158 L162 172" fill="none" stroke="${accentGold}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
          <line x1="115" y1="152" x2="115" y2="170" stroke="${accentGold}" stroke-width="1.2" stroke-dasharray="2 2"/>
          <text x="122" y="114" font-size="9" fill="${strokePrimary}" text-anchor="middle" font-weight="600">পেট ও কনুই ফাঁকা, আঙুল কিবলামুখী</text>
        `;
      captionSvg = isFemale ? 'জড়সড় সিজদা — বাহু ও কনুই মাটিতে' : 'খোলা সিজদা — পেট রান ও কনুই মাটি থেকে আলাদা';
      break;

    case 'jalsah':
    case 'tashahhud': {
      const isFingerUp = posture === 'tashahhud';
      bodySvg = isFemale
        ? `
          <circle cx="110" cy="76" r="10.5" fill="${garmentFill}" stroke="${strokePrimary}" stroke-width="2.2"/>
          <path d="M100 76 L92 146 L146 154 L148 172 L72 172 Q84 114 100 76 Z" fill="${garmentFill}" stroke="${strokePrimary}" stroke-width="2.2" stroke-linejoin="round"/>
          <line x1="76" y1="172" x2="54" y2="172" stroke="${strokePrimary}" stroke-width="4" stroke-linecap="round"/>
          <line x1="116" y1="126" x2="144" y2="146" stroke="${accentGold}" stroke-width="3" stroke-linecap="round"/>
          ${
            isFingerUp
              ? `<line x1="145" y1="146" x2="155" y2="136" stroke="${accentGold}" stroke-width="2.6" stroke-linecap="round"/>
                 <text x="172" y="128" font-size="9" fill="${strokePrimary}" font-weight="600">শাহাদাত আঙুল</text>`
              : ''
          }
        `
        : `
          <circle cx="112" cy="74" r="10.5" fill="${garmentFill}" stroke="${strokePrimary}" stroke-width="2.2"/>
          <path d="M104 85 L120 85 L122 144 L98 144 Z" fill="${garmentFill}" stroke="${strokePrimary}" stroke-width="2.2" stroke-linejoin="round"/>
          <line x1="112" y1="144" x2="154" y2="148" stroke="${strokePrimary}" stroke-width="6.5" stroke-linecap="round"/>
          <line x1="154" y1="148" x2="148" y2="172" stroke="${strokePrimary}" stroke-width="5" stroke-linecap="round"/>
          <line x1="94" y1="172" x2="128" y2="172" stroke="${strokePrimary}" stroke-width="4" stroke-linecap="round"/>
          <path d="M84 156 L84 172 L96 172" fill="none" stroke="${accentGold}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
          <line x1="120" y1="104" x2="148" y2="140" stroke="${accentGold}" stroke-width="3" stroke-linecap="round"/>
          ${
            isFingerUp
              ? `<line x1="149" y1="140" x2="160" y2="130" stroke="${accentGold}" stroke-width="2.6" stroke-linecap="round"/>
                 <text x="174" y="124" font-size="9" fill="${strokePrimary}" font-weight="600">ইশারা</text>`
              : ''
          }
        `;
      captionSvg = isFingerUp
        ? isFemale
          ? 'তাওয়াররুক বৈঠক ও শাহাদাত আঙুলে ইশারা'
          : 'ইফতিরাস বৈঠক ও “লা ইলাহা” বলার সময় ইশারা'
        : isFemale
          ? 'দুই পা ডানদিকে বের করে বসা'
          : 'বাম পায়ের ওপর বসা, ডান পা খাড়া';
      break;
    }

    case 'salam':
      bodySvg = `
        <circle cx="118" cy="68" r="11" fill="${garmentFill}" stroke="${strokePrimary}" stroke-width="2.2"/>
        <path d="M98 84 Q118 78 138 84 L144 168 L92 168 Z" fill="${garmentFill}" stroke="${strokePrimary}" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M90 66 Q100 54 106 58" fill="none" stroke="${accentGold}" stroke-width="2" stroke-linecap="round"/>
        <path d="M146 66 Q136 54 130 58" fill="none" stroke="${accentGold}" stroke-width="2" stroke-linecap="round"/>
        <polygon points="88,67 94,61 96,70" fill="${accentGold}"/>
        <polygon points="148,67 142,61 140,70" fill="${accentGold}"/>
        <text x="72" y="68" font-size="9" fill="${strokePrimary}" text-anchor="end" font-weight="600">২. বামে</text>
        <text x="164" y="68" font-size="9" fill="${strokePrimary}" font-weight="600">১. ডানে</text>
      `;
      captionSvg = 'প্রথমে ডান কাঁধে, পরে বাম কাঁধে সালাম ফেরানো';
      break;
  }

  return `
    <svg viewBox="0 0 240 202" class="w-full max-w-[260px] h-auto mx-auto block" role="img" aria-label="${captionSvg}">
      <rect x="4" y="4" width="232" height="194" rx="12" fill="var(--np-surface)" stroke="var(--np-border)" stroke-width="1"/>
      ${baseFrame}
      ${bodySvg}
    </svg>
    <p class="text-[11px] text-center text-[var(--np-text-muted)] mt-2 font-medium">${captionSvg}</p>
  `;
}
