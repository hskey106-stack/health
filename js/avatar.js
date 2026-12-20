// 사람 아바타 SVG 렌더러 (가발, 모자, 옷, 신발, 가방, 악세사리 레이어 합성)

(function () {
  window.AVATAR_SLOTS = [
    { id: 'all', label: '전체' },
    { id: 'outfit', label: '👕 옷' },
    { id: 'hair', label: '💇 가발' },
    { id: 'hat', label: '🎩 모자' },
    { id: 'shoes', label: '👟 신발' },
    { id: 'bag', label: '🎒 가방' },
    { id: 'acc', label: '✨ 악세사리' }
  ];

  function getItemById(id) {
    if (!id) return null;
    const items = (window.Store && window.Store.getState().shopItems) || window.DEFAULT_SHOP_ITEMS || [];
    return items.find((i) => i.id === id) || null;
  }

  function renderBackLayer(parts) {
    let svg = '';
    const hair = getItemById(parts.hair);
    const outfit = getItemById(parts.outfit);
    const bag = getItemById(parts.bag);

    // 긴 머리 / 양갈래 뒷머리
    if (hair) {
      const c = hair.color || '#4a3222';
      if (hair.styleKey === 'long' || hair.styleKey === 'pink_long' || hair.styleKey === 'wave') {
        svg += `<path d="M35 42 C27 56 26 84 34 94 L86 94 C94 84 93 56 85 42 Z" fill="${c}" />`;
      } else if (hair.styleKey === 'twin') {
        svg += `<ellipse cx="27" cy="64" rx="10" ry="20" fill="${c}" />`;
        svg += `<ellipse cx="93" cy="64" rx="10" ry="20" fill="${c}" />`;
      } else if (hair.styleKey === 'ponytail') {
        svg += `<path d="M84 36 C100 38 104 62 94 78 C88 68 86 52 82 44 Z" fill="${c}" />`;
      }
    }

    // 히어로 망토 / 천사 날개 등 뒷레이어
    if (outfit && outfit.styleKey === 'hero') {
      svg += `<path d="M34 74 L20 124 L100 124 L86 74 Z" fill="#ef4444" stroke="#b91c1c" stroke-width="2" />`;
    }
    if (bag) {
      if (bag.styleKey === 'wings') {
        svg += `<path d="M38 82 C14 70 10 92 28 104 C20 108 24 118 38 108 Z" fill="#ffffff" stroke="#93c5fd" stroke-width="2" />`;
        svg += `<path d="M82 82 C106 70 110 92 92 104 C100 108 96 118 82 108 Z" fill="#ffffff" stroke="#93c5fd" stroke-width="2" />`;
      } else if (bag.styleKey === 'jetpack') {
        svg += `<rect x="26" y="76" width="12" height="28" rx="5" fill="#64748b" stroke="#334155" stroke-width="2" />`;
        svg += `<rect x="82" y="76" width="12" height="28" rx="5" fill="#64748b" stroke="#334155" stroke-width="2" />`;
        svg += `<polygon points="28,104 36,104 32,116" fill="#f97316" />`;
        svg += `<polygon points="84,104 92,104 88,116" fill="#f97316" />`;
      } else if (bag.styleKey === 'backpack') {
        const bc = bag.color || '#f59e0b';
        svg += `<rect x="26" y="74" width="68" height="36" rx="12" fill="${bc}" stroke="#1e293b" stroke-width="2" />`;
      }
    }

    return svg;
  }

  function renderOutfitAndBody(parts) {
    const outfit = getItemById(parts.outfit);
    const skin = '#fde2c8';
    const skinStroke = '#d4a373';

    // 기본 팔과 다리
    let svg = `
      <!-- 팔 -->
      <rect x="24" y="76" width="13" height="30" rx="6.5" fill="${skin}" stroke="${skinStroke}" stroke-width="1.5" />
      <rect x="83" y="76" width="13" height="30" rx="6.5" fill="${skin}" stroke="${skinStroke}" stroke-width="1.5" />
      <!-- 다리 -->
      <rect x="44" y="108" width="12" height="24" rx="5" fill="${skin}" stroke="${skinStroke}" stroke-width="1.5" />
      <rect x="64" y="108" width="12" height="24" rx="5" fill="${skin}" stroke="${skinStroke}" stroke-width="1.5" />
    `;

    // 옷 스타일
    const style = outfit ? outfit.styleKey : 'default';
    const primary = (outfit && outfit.color) || '#3b82f6';

    if (style === 'doctor') {
      // 하얀 의사 가운 + 파란 이너
      svg += `
        <path d="M36 74 L84 74 L88 116 L32 116 Z" fill="#ffffff" stroke="#94a3b8" stroke-width="2" />
        <polygon points="50,74 70,74 60,96" fill="#2563eb" />
        <line x1="60" y1="96" x2="60" y2="116" stroke="#cbd5e1" stroke-width="2" />
        <rect x="23" y="75" width="14" height="24" rx="6" fill="#ffffff" stroke="#94a3b8" stroke-width="1.5" />
        <rect x="83" y="75" width="14" height="24" rx="6" fill="#ffffff" stroke="#94a3b8" stroke-width="1.5" />
        <rect x="68" y="92" width="10" height="10" rx="2" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1" />
      `;
    } else if (style === 'vest') {
      // 구급대원 조끼
      svg += `
        <rect x="37" y="74" width="46" height="36" rx="10" fill="#1e3a8a" />
        <rect x="40" y="74" width="40" height="36" rx="8" fill="#f97316" />
        <rect x="40" y="96" width="40" height="5" fill="#fef08a" />
        <rect x="44" y="106" width="14" height="12" rx="3" fill="#1e293b" />
        <rect x="62" y="106" width="14" height="12" rx="3" fill="#1e293b" />
      `;
    } else if (style === 'hero') {
      // 히어로 슈트
      svg += `
        <rect x="37" y="74" width="46" height="38" rx="10" fill="#2563eb" stroke="#1d4ed8" stroke-width="2" />
        <polygon points="60,80 63,87 70,87 64,91 66,98 60,94 54,98 56,91 50,87 57,87" fill="#facc15" />
        <rect x="37" y="102" width="46" height="5" fill="#facc15" />
        <rect x="44" y="107" width="13" height="12" rx="3" fill="#1d4ed8" />
        <rect x="63" y="107" width="13" height="12" rx="3" fill="#1d4ed8" />
      `;
    } else if (style === 'school') {
      // 교복/스쿨룩
      svg += `
        <rect x="37" y="74" width="46" height="34" rx="8" fill="#1e3a8a" />
        <polygon points="52,74 68,74 60,86" fill="#ffffff" />
        <polygon points="57,80 63,80 60,92" fill="#ef4444" />
        <path d="M40 104 L80 104 L84 118 L36 118 Z" fill="#334155" />
      `;
    } else if (style === 'overall') {
      // 멜빵바지
      svg += `
        <rect x="37" y="74" width="46" height="24" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5" />
        <rect x="40" y="84" width="40" height="28" rx="6" fill="${primary}" />
        <rect x="44" y="74" width="6" height="14" fill="${primary}" />
        <rect x="70" y="74" width="6" height="14" fill="${primary}" />
        <circle cx="47" cy="87" r="2" fill="#facc15" />
        <circle cx="73" cy="87" r="2" fill="#facc15" />
      `;
    } else if (style === 'space') {
      // 우주복
      svg += `
        <rect x="35" y="74" width="50" height="40" rx="12" fill="#f8fafc" stroke="#94a3b8" stroke-width="2" />
        <rect x="48" y="82" width="24" height="14" rx="4" fill="#38bdf8" stroke="#0284c7" stroke-width="1.5" />
        <rect x="35" y="99" width="50" height="6" fill="#2563eb" />
      `;
    } else if (style === 'dress') {
      // 원피스
      svg += `
        <path d="M40 74 L80 74 L90 118 L30 118 Z" fill="${primary}" stroke="#ffffff" stroke-width="1.5" />
        <circle cx="60" cy="86" r="4" fill="#ffffff" opacity="0.7" />
      `;
    } else {
      // 기본 티셔츠 & 바지
      svg += `
        <rect x="37" y="74" width="46" height="32" rx="9" fill="${primary}" />
        <path d="M51 74 Q60 82 69 74" fill="none" stroke="#ffffff" stroke-width="2.5" />
        <rect x="42" y="103" width="16" height="14" rx="4" fill="#334155" />
        <rect x="62" y="103" width="16" height="14" rx="4" fill="#334155" />
      `;
    }

    // 얼굴
    svg += `
      <circle cx="60" cy="48" r="26" fill="${skin}" stroke="${skinStroke}" stroke-width="2" />
      <!-- 볼터치 -->
      <ellipse cx="44" cy="54" rx="4.5" ry="2.5" fill="#fda4af" opacity="0.75" />
      <ellipse cx="76" cy="54" rx="4.5" ry="2.5" fill="#fda4af" opacity="0.75" />
      <!-- 눈 -->
      <circle cx="50" cy="47" r="3.4" fill="#1e293b" />
      <circle cx="70" cy="47" r="3.4" fill="#1e293b" />
      <circle cx="51" cy="45.8" r="1.1" fill="#ffffff" />
      <circle cx="71" cy="45.8" r="1.1" fill="#ffffff" />
      <!-- 미소 -->
      <path d="M53 56 Q60 63 67 56" fill="none" stroke="#be123c" stroke-width="2.4" stroke-linecap="round" />
    `;

    return svg;
  }

  function renderShoes(parts) {
    const shoes = getItemById(parts.shoes);
    const c = (shoes && shoes.color) || '#ffffff';
    const stroke = (shoes && shoes.stroke) || '#3b82f6';
    const style = shoes ? shoes.styleKey : 'default';

    if (style === 'boots') {
      return `
        <rect x="41" y="122" width="17" height="14" rx="5" fill="${c}" stroke="${stroke}" stroke-width="2" />
        <rect x="62" y="122" width="17" height="14" rx="5" fill="${c}" stroke="${stroke}" stroke-width="2" />
      `;
    }
    if (style === 'roller') {
      return `
        <rect x="40" y="125" width="18" height="10" rx="4" fill="${c}" stroke="${stroke}" stroke-width="1.5" />
        <rect x="62" y="125" width="18" height="10" rx="4" fill="${c}" stroke="${stroke}" stroke-width="1.5" />
        <circle cx="44" cy="137" r="3" fill="#0f172a" />
        <circle cx="54" cy="137" r="3" fill="#0f172a" />
        <circle cx="66" cy="137" r="3" fill="#0f172a" />
        <circle cx="76" cy="137" r="3" fill="#0f172a" />
      `;
    }
    return `
      <rect x="40" y="126" width="18" height="10" rx="5" fill="${c}" stroke="${stroke}" stroke-width="2" />
      <rect x="62" y="126" width="18" height="10" rx="5" fill="${c}" stroke="${stroke}" stroke-width="2" />
    `;
  }

  function renderHairFront(parts) {
    const hair = getItemById(parts.hair);
    const c = (hair && hair.color) || '#3f2a1d';
    const style = hair ? hair.styleKey : 'default';

    if (style === 'bob' || style === 'long' || style === 'pink_long' || style === 'twin') {
      return `
        <path d="M33 46 C33 24 87 24 87 46 C82 36 72 34 60 34 C48 34 38 36 33 46 Z" fill="${c}" />
        <path d="M33 42 C29 52 31 64 36 68 L38 44 Z" fill="${c}" />
        <path d="M87 42 C91 52 89 64 84 68 L82 44 Z" fill="${c}" />
      `;
    }
    if (style === 'spiky') {
      return `
        <path d="M34 42 L38 22 L48 28 L58 16 L66 28 L78 20 L86 42 C76 34 44 34 34 42 Z" fill="${c}" />
      `;
    }
    if (style === 'wave') {
      return `
        <path d="M32 45 C32 22 88 22 88 45 C78 36 68 38 60 33 C52 38 42 36 32 45 Z" fill="${c}" />
      `;
    }
    // default / short / ponytail
    return `
      <path d="M34 44 C34 21 86 21 86 44 C78 33 42 33 34 44 Z" fill="${c}" />
    `;
  }

  function renderHat(parts) {
    const hat = getItemById(parts.hat);
    if (!hat) return '';
    const c = hat.color || '#2563eb';
    const style = hat.styleKey;

    if (style === 'cap') {
      return `
        <path d="M34 30 C36 14 84 14 86 30 Z" fill="${c}" stroke="#1e293b" stroke-width="1.5" />
        <path d="M32 30 L94 30 C94 34 80 35 60 34 L32 32 Z" fill="${c}" stroke="#1e293b" stroke-width="1.5" />
      `;
    }
    if (style === 'nurse') {
      return `
        <path d="M40 26 L46 12 L74 12 L80 26 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="2" />
        <rect x="57" y="15" width="6" height="10" fill="#ef4444" />
        <rect x="55" y="17" width="10" height="6" fill="#ef4444" />
      `;
    }
    if (style === 'crown') {
      return `
        <polygon points="40,26 42,10 52,18 60,8 68,18 78,10 80,26" fill="#facc15" stroke="#ca8a04" stroke-width="2" />
        <circle cx="60" cy="20" r="2.5" fill="#ef4444" />
      `;
    }
    if (style === 'wizard') {
      return `
        <polygon points="36,28 60,2 84,28" fill="#6366f1" stroke="#312e81" stroke-width="1.5" />
        <ellipse cx="60" cy="28" rx="30" ry="5" fill="#4f46e5" stroke="#312e81" stroke-width="1.5" />
        <circle cx="60" cy="18" r="3" fill="#fde047" />
      `;
    }
    if (style === 'bunny') {
      return `
        <ellipse cx="47" cy="12" rx="6" ry="14" fill="#ffffff" stroke="#f472b6" stroke-width="2" />
        <ellipse cx="73" cy="12" rx="6" ry="14" fill="#ffffff" stroke="#f472b6" stroke-width="2" />
        <ellipse cx="47" cy="13" rx="3" ry="9" fill="#fbcfe8" />
        <ellipse cx="73" cy="13" rx="3" ry="9" fill="#fbcfe8" />
      `;
    }
    if (style === 'beret') {
      return `
        <ellipse cx="62" cy="20" rx="26" ry="10" fill="${c}" stroke="#1e293b" stroke-width="1.5" />
        <line x1="60" y1="10" x2="62" y2="6" stroke="#1e293b" stroke-width="2" />
      `;
    }
    if (style === 'helmet') {
      return `
        <path d="M32 34 C34 10 86 10 88 34 Z" fill="${c}" stroke="#1d4ed8" stroke-width="2" />
        <rect x="44" y="20" width="32" height="5" rx="2.5" fill="#ffffff" opacity="0.7" />
      `;
    }
    return '';
  }

  function renderBagFront(parts) {
    const bag = getItemById(parts.bag);
    if (!bag) return '';
    const style = bag.styleKey;
    const c = bag.color || '#f59e0b';

    if (style === 'medkit') {
      return `
        <rect x="78" y="88" width="24" height="20" rx="4" fill="#ffffff" stroke="#ef4444" stroke-width="2" />
        <path d="M86 88 L86 83 L94 83 L94 88" fill="none" stroke="#ef4444" stroke-width="2" />
        <rect x="88" y="93" width="4" height="10" fill="#ef4444" />
        <rect x="85" y="96" width="10" height="4" fill="#ef4444" />
      `;
    }
    if (style === 'crossbag') {
      return `
        <line x1="42" y1="74" x2="82" y2="104" stroke="#78350f" stroke-width="3" />
        <rect x="74" y="96" width="18" height="15" rx="4" fill="${c}" stroke="#78350f" stroke-width="1.5" />
      `;
    }
    if (style === 'tote') {
      return `
        <rect x="16" y="90" width="20" height="22" rx="4" fill="${c}" stroke="#1e293b" stroke-width="1.5" />
        <path d="M21 90 C21 82 31 82 31 90" fill="none" stroke="#1e293b" stroke-width="2" />
      `;
    }
    return '';
  }

  function renderAcc(parts) {
    const acc = getItemById(parts.acc);
    if (!acc) return '';
    const style = acc.styleKey;
    const c = acc.color || '#2563eb';

    if (style === 'glasses') {
      return `
        <circle cx="50" cy="47" r="7.5" fill="none" stroke="${c}" stroke-width="2.2" />
        <circle cx="70" cy="47" r="7.5" fill="none" stroke="${c}" stroke-width="2.2" />
        <line x1="57.5" y1="47" x2="62.5" y2="47" stroke="${c}" stroke-width="2.2" />
      `;
    }
    if (style === 'sunglasses') {
      return `
        <rect x="41" y="41" width="17" height="11" rx="3" fill="#0f172a" />
        <rect x="62" y="41" width="17" height="11" rx="3" fill="#0f172a" />
        <line x1="58" y1="45" x2="62" y2="45" stroke="#0f172a" stroke-width="2.5" />
      `;
    }
    if (style === 'stethoscope') {
      return `
        <path d="M46 72 C46 92 74 92 74 72" fill="none" stroke="#334155" stroke-width="3" />
        <circle cx="60" cy="92" r="4.5" fill="#94a3b8" stroke="#334155" stroke-width="1.5" />
      `;
    }
    if (style === 'bowtie') {
      return `
        <polygon points="52,72 60,76 52,80" fill="${c}" />
        <polygon points="68,72 60,76 68,80" fill="${c}" />
        <circle cx="60" cy="76" r="2.5" fill="#ffffff" />
      `;
    }
    if (style === 'mask') {
      return `
        <rect x="46" y="51" width="28" height="15" rx="5" fill="#e0f2fe" stroke="#38bdf8" stroke-width="1.5" />
        <line x1="35" y1="53" x2="46" y2="55" stroke="#93c5fd" stroke-width="1.5" />
        <line x1="74" y1="55" x2="85" y2="53" stroke="#93c5fd" stroke-width="1.5" />
      `;
    }
    if (style === 'wand') {
      return `
        <line x1="18" y1="98" x2="10" y2="66" stroke="#a16207" stroke-width="3" stroke-linecap="round" />
        <polygon points="10,56 12,62 18,62 13,66 15,72 10,68 5,72 7,66 2,62 8,62" fill="#facc15" stroke="#ca8a04" stroke-width="1" />
      `;
    }
    if (style === 'star') {
      return `
        <polygon points="48,82 50,86 54,86 51,89 52,93 48,90 44,93 45,89 42,86 46,86" fill="#facc15" stroke="#ca8a04" stroke-width="1" />
      `;
    }
    return '';
  }

  window.AvatarRenderer = {
    renderSvg: (equippedParts, size = 110) => {
      const parts = equippedParts || {};
      return `
        <svg viewBox="0 0 120 144" width="${size}" height="${Math.round(size * 1.2)}" xmlns="http://www.w3.org/2000/svg" style="display:block; margin:0 auto;">
          ${renderBackLayer(parts)}
          ${renderOutfitAndBody(parts)}
          ${renderShoes(parts)}
          ${renderHairFront(parts)}
          ${renderHat(parts)}
          ${renderBagFront(parts)}
          ${renderAcc(parts)}
        </svg>
      `;
    }
  };
})();
