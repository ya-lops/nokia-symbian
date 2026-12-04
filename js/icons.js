(function () {
  window.Symbian = window.Symbian || {};

  // Authentic Symbian S60v3 3D glossy isometric SVGs modeled after real Nokia screenshots,
  // rasterized to 40x40 PNGs so they show genuine 2006 LCD pixel edges.
  const RAW_SVGS = {
    contacts: `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">
        <defs>
          <linearGradient id="cb1" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#60b5f7"/><stop offset="100%" stop-color="#1456a8"/>
          </linearGradient>
        </defs>
        <polygon points="14,7 36,10 36,41 14,38" fill="#525a65"/>
        <polygon points="12,8 33,11 33,40 12,37" fill="#eef4fa"/>
        <polygon points="10,7 30,10 30,41 10,38" fill="url(#cb1)" stroke="#0f3c78" stroke-width="1.4"/>
        <path d="M16 17c3 0 5 2 5 4s-2 4-5 4v7l-2-1V17z" fill="#ffffff" opacity="0.95"/>
        <rect x="30" y="13" width="3" height="25" fill="#d0dae6"/>
      </svg>`,

    messages: `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">
        <defs>
          <linearGradient id="mg1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#ffe761"/><stop offset="60%" stop-color="#f2a918"/><stop offset="100%" stop-color="#b86b00"/>
          </linearGradient>
          <linearGradient id="mg2" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#fff49c"/><stop offset="100%" stop-color="#f5b826"/>
          </linearGradient>
        </defs>
        <polygon points="8,13 41,15 41,37 8,35" fill="#704000" opacity="0.5"/>
        <polygon points="6,12 39,14 39,36 6,34" fill="url(#mg1)" stroke="#ffffff" stroke-width="1.3"/>
        <polygon points="6,12 39,14 22.5,26" fill="url(#mg2)" stroke="#8c5000" stroke-width="1.1"/>
        <line x1="7" y1="33" x2="18" y2="23" stroke="#8c5000" stroke-width="1.2"/>
        <line x1="38" y1="35" x2="27" y2="24" stroke="#8c5000" stroke-width="1.2"/>
      </svg>`,

    snake: `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">
        <defs>
          <linearGradient id="fg1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#ffe852"/><stop offset="100%" stop-color="#e3a600"/>
          </linearGradient>
          <linearGradient id="dc1" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#6ef268"/><stop offset="100%" stop-color="#17781c"/>
          </linearGradient>
        </defs>
        <polygon points="6,12 16,12 19,15 36,15 36,35 6,35" fill="#d99a00" stroke="#7d5200" stroke-width="1.2"/>
        <polygon points="7,16 39,17 37,37 6,35" fill="url(#fg1)" stroke="#ffffff" stroke-width="1.3"/>
        <polygon points="24,25 34,21 43,25 43,36 33,40 24,36" fill="url(#dc1)" stroke="#0f4712" stroke-width="1.2"/>
        <circle cx="33" cy="25" r="1.5" fill="#fff"/>
        <circle cx="29" cy="31" r="1.4" fill="#fff"/>
        <circle cx="38" cy="30" r="1.4" fill="#fff"/>
        <circle cx="38" cy="35" r="1.4" fill="#fff"/>
      </svg>`,

    camera: `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">
        <defs>
          <linearGradient id="camBody" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#ffffff"/><stop offset="60%" stop-color="#cfd8e3"/><stop offset="100%" stop-color="#7c8796"/>
          </linearGradient>
          <radialGradient id="camLens" cx="40%" cy="35%" r="60%">
            <stop offset="0%" stop-color="#9be0ff"/><stop offset="55%" stop-color="#1c75d8"/><stop offset="100%" stop-color="#092954"/>
          </radialGradient>
        </defs>
        <polygon points="8,14 40,17 42,19 42,36 38,38 8,34" fill="url(#camBody)" stroke="#3e4652" stroke-width="1.3"/>
        <rect x="13" y="10" width="8" height="4" rx="1" fill="#4f5866"/>
        <circle cx="24" cy="26" r="9" fill="#5b6470" stroke="#e5ebf2" stroke-width="1.5"/>
        <circle cx="24" cy="26" r="6.5" fill="url(#camLens)"/>
        <circle cx="22" cy="24" r="2" fill="#ffffff" opacity="0.8"/>
        <rect x="33" y="20" width="5" height="3" fill="#2b3340"/>
      </svg>`,

    gallery: `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">
        <defs>
          <linearGradient id="nt1" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#ff6b4a"/><stop offset="100%" stop-color="#b80f0a"/>
          </linearGradient>
        </defs>
        <rect x="9" y="10" width="26" height="24" rx="2" fill="#eef3f8" stroke="#47515e" stroke-width="1.4"/>
        <rect x="15" y="13" width="14" height="8" fill="#5e6875"/>
        <rect x="15" y="24" width="14" height="7" fill="#5e6875"/>
        <rect x="11" y="12" width="2.5" height="2.5" fill="#3a414a"/><rect x="11" y="17" width="2.5" height="2.5" fill="#3a414a"/>
        <rect x="11" y="22" width="2.5" height="2.5" fill="#3a414a"/><rect x="11" y="27" width="2.5" height="2.5" fill="#3a414a"/>
        <rect x="31" y="12" width="2.5" height="2.5" fill="#3a414a"/><rect x="31" y="17" width="2.5" height="2.5" fill="#3a414a"/>
        <rect x="31" y="22" width="2.5" height="2.5" fill="#3a414a"/><rect x="31" y="27" width="2.5" height="2.5" fill="#3a414a"/>
        <path d="M33 13v18c0 3.5-3 6-6 6s-4.5-2-4.5-4.5 2-4.5 4.5-4.5c1.2 0 2.3.4 3 1V16l7-2v4l-4 1z" fill="url(#nt1)" stroke="#ffffff" stroke-width="1"/>
      </svg>`,

    music: `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">
        <defs>
          <linearGradient id="mRed" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#ff6e42"/><stop offset="100%" stop-color="#c21807"/>
          </linearGradient>
        </defs>
        <path d="M16 32V11l19-4v20h-4V12l-11 2v18z" fill="url(#mRed)" stroke="#fff" stroke-width="1.1"/>
        <ellipse cx="12.5" cy="32" rx="5.5" ry="4" fill="url(#mRed)" stroke="#fff" stroke-width="1"/>
        <circle cx="31" cy="31" r="9.5" fill="#ffffff" stroke="#525a65" stroke-width="1.3"/>
        <polygon points="28,26 37,31 28,36" fill="#22a82e"/>
      </svg>`,

    clock: `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">
        <defs>
          <radialGradient id="clkFace" cx="40%" cy="35%" r="65%">
            <stop offset="0%" stop-color="#ffffff"/><stop offset="70%" stop-color="#9ad4fa"/><stop offset="100%" stop-color="#4898db"/>
          </radialGradient>
        </defs>
        <rect x="8" y="8" width="32" height="32" rx="4" fill="#d9e3ec" stroke="#485361" stroke-width="1.5"/>
        <rect x="10" y="10" width="28" height="28" rx="3" fill="#ffffff" opacity="0.6"/>
        <circle cx="24" cy="24" r="11.5" fill="url(#clkFace)" stroke="#1b4d89" stroke-width="1.5"/>
        <line x1="24" y1="24" x2="19" y2="18" stroke="#112233" stroke-width="2" stroke-linecap="round"/>
        <line x1="24" y1="24" x2="31" y2="21" stroke="#112233" stroke-width="1.6" stroke-linecap="round"/>
        <line x1="24" y1="24" x2="24" y2="33" stroke="#d12a2a" stroke-width="1.2"/>
        <circle cx="24" cy="24" r="1.6" fill="#112233"/>
      </svg>`,

    calculator: `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">
        <defs>
          <linearGradient id="calcB" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#5a9bf2"/><stop offset="100%" stop-color="#194a9c"/>
          </linearGradient>
        </defs>
        <rect x="12" y="6" width="24" height="36" rx="3" fill="url(#calcB)" stroke="#ffffff" stroke-width="1.3"/>
        <rect x="15" y="10" width="18" height="9" fill="#d4e7d2" stroke="#123061" stroke-width="1"/>
        <text x="31" y="17.5" text-anchor="end" font-family="Tahoma,sans-serif" font-size="8" font-weight="bold" fill="#112211">12</text>
        <rect x="15" y="22" width="4" height="4" fill="#ffffff"/><rect x="22" y="22" width="4" height="4" fill="#ffffff"/><rect x="29" y="22" width="4" height="4" fill="#ffffff"/>
        <rect x="15" y="28" width="4" height="4" fill="#ffffff"/><rect x="22" y="28" width="4" height="4" fill="#ffffff"/><rect x="29" y="28" width="4" height="4" fill="#ffffff"/>
        <rect x="15" y="34" width="4" height="4" fill="#ffffff"/><rect x="22" y="34" width="4" height="4" fill="#ffffff"/><rect x="29" y="34" width="4" height="4" fill="#ffd24d"/>
      </svg>`,

    notes: `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">
        <polygon points="13,7 37,7 37,33 13,33" fill="#f7cb39" stroke="#7a5600" stroke-width="1.2"/>
        <polygon points="8,13 33,10 36,36 11,39" fill="#ffe45c" stroke="#7a5600" stroke-width="1.3"/>
        <line x1="14" y1="18" x2="29" y2="16" stroke="#8a6000" stroke-width="1.6"/>
        <line x1="15" y1="24" x2="30" y2="22" stroke="#8a6000" stroke-width="1.6"/>
        <line x1="16" y1="30" x2="27" y2="29" stroke="#8a6000" stroke-width="1.6"/>
      </svg>`,

    profiles: `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">
        <defs>
          <linearGradient id="pf1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#ffe852"/><stop offset="100%" stop-color="#e3a600"/>
          </linearGradient>
        </defs>
        <polygon points="6,12 16,12 19,15 36,15 36,35 6,35" fill="#d99a00" stroke="#7d5200" stroke-width="1.2"/>
        <polygon points="7,16 39,17 37,37 6,35" fill="url(#pf1)" stroke="#ffffff" stroke-width="1.3"/>
        <path d="M29 19l-6 4h-4v7h4l6 4V19z" fill="#3a7de0" stroke="#103670" stroke-width="1.2"/>
        <path d="M33 22c2 2 2 7 0 9" fill="none" stroke="#103670" stroke-width="2" stroke-linecap="round"/>
      </svg>`,

    browser: `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">
        <defs>
          <radialGradient id="earth" cx="35%" cy="35%" r="65%">
            <stop offset="0%" stop-color="#6ee0ff"/><stop offset="55%" stop-color="#1e75d9"/><stop offset="100%" stop-color="#0b2e6e"/>
          </radialGradient>
        </defs>
        <polygon points="6,11 16,11 19,14 35,14 35,34 6,34" fill="#d99a00" stroke="#7d5200" stroke-width="1.2"/>
        <polygon points="7,15 38,16 36,36 6,34" fill="#ffe852" stroke="#ffffff" stroke-width="1.2"/>
        <circle cx="31" cy="29" r="10.5" fill="url(#earth)" stroke="#ffffff" stroke-width="1.2"/>
        <path d="M25 24c3-1 5 1 4 4s4 3 6 1c1 3-2 7-6 7-3 0-6-3-6-6 0-2 1-4 2-6z" fill="#32c94b"/>
      </svg>`,

    settings: `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">
        <defs>
          <linearGradient id="wr1" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#ffffff"/><stop offset="100%" stop-color="#7c8796"/>
          </linearGradient>
        </defs>
        <polygon points="6,11 16,11 19,14 35,14 35,34 6,34" fill="#d99a00" stroke="#7d5200" stroke-width="1.2"/>
        <polygon points="7,15 38,16 36,36 6,34" fill="#ffe852" stroke="#ffffff" stroke-width="1.2"/>
        <path d="M35 20a6 6 0 0 0-7.5 7.5L20 35l3 3 7.5-7.5A6 6 0 0 0 38 23l-3 3-3-3 3-3z" fill="url(#wr1)" stroke="#333c47" stroke-width="1.3"/>
      </svg>`
  };

  const CACHE = {};

  function buildPixelIcon(key) {
    if (CACHE[key]) return CACHE[key];
    const svg = RAW_SVGS[key];
    if (!svg) return "";
    // Create crisp 38x38 pixelated raster via DataURI + Image -> Canvas
    const dataUrl = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg.trim());
    CACHE[key] = dataUrl;
    // Upgrade asynchronously to 38x38 quantized raster for genuine Symbian pixel edges
    const img = new Image();
    img.onload = function () {
      try {
        const c = document.createElement("canvas");
        c.width = 36;
        c.height = 36;
        const g = c.getContext("2d");
        g.imageSmoothingEnabled = false;
        g.drawImage(img, 0, 0, 36, 36);
        CACHE[key] = c.toDataURL("image/png");
        // Update already mounted icons if present
        document.querySelectorAll('img[data-s60-icon="' + key + '"]').forEach(function (el) {
          el.src = CACHE[key];
        });
      } catch (e) {}
    };
    img.src = dataUrl;
    return dataUrl;
  }

  // Pre-warm all icons immediately
  Object.keys(RAW_SVGS).forEach(buildPixelIcon);

  window.Symbian.getS60IconHtml = function (key, extraClass) {
    const src = buildPixelIcon(key);
    const cls = extraClass ? ("menu-icon " + extraClass) : "menu-icon";
    return '<img class="' + cls + '" data-s60-icon="' + key + '" src="' + src + '" alt="" draggable="false" />';
  };
})();
