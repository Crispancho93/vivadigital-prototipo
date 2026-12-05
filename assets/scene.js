/* Escena ilustrada del setup gamer (SVG). Cada objeto navegable lleva class="obj" y data-cat.
   Coordenadas en viewBox 0 60 800 540. Los colores de luz usan var(--glow) para que
   cada marca "tome" el setup con su color. */
(() => {
  const VB = "0 60 800 540";

  const defs = `
    <defs>
      <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#171D33"/><stop offset="1" stop-color="#0A0D18"/></linearGradient>
      <linearGradient id="deskTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2E3650"/><stop offset="1" stop-color="#232A40"/></linearGradient>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1B1446"/><stop offset=".55" stop-color="#7A2A7E"/><stop offset="1" stop-color="#F0597A"/></linearGradient>
      <linearGradient id="sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD36B"/><stop offset="1" stop-color="#FF6A4A"/></linearGradient>
      <linearGradient id="metal" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1A2031"/><stop offset=".5" stop-color="#2B3349"/><stop offset="1" stop-color="#1A2031"/></linearGradient>
      <filter id="blur40" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="40"/></filter>
      <filter id="blur6" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
      <clipPath id="screenClip"><rect x="348" y="128" width="234" height="144" rx="3"/></clipPath>
      <clipPath id="lapClip"><rect x="192" y="292" width="84" height="64" rx="2"/></clipPath>
    </defs>`;

  const fan = (cx, cy, r) => `
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="#0B0F18" stroke="var(--glow)" stroke-width="3" class="led"/>
    <g stroke="#3A4560" stroke-width="2.2" stroke-linecap="round">
      <path d="M${cx} ${cy} q ${r * .5} ${-r * .2} ${r * .62} ${-r * .62}"/><path d="M${cx} ${cy} q ${-r * .2} ${r * .5} ${r * .62} ${r * .62}"/>
      <path d="M${cx} ${cy} q ${-r * .5} ${r * .2} ${-r * .62} ${r * .62}"/><path d="M${cx} ${cy} q ${r * .2} ${-r * .5} ${-r * .62} ${-r * .62}"/>
    </g>
    <circle cx="${cx}" cy="${cy}" r="${r * .18}" fill="#2B3349"/>`;

  const desk = `
  <svg class="scene-svg" viewBox="${VB}" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
    ${defs}
    <ellipse class="glow-blob" cx="470" cy="250" rx="300" ry="150" fill="var(--glow)" opacity=".42" filter="url(#blur40)"/>
    <ellipse class="glow-blob" cx="720" cy="300" rx="90" ry="120" fill="var(--glow)" opacity=".25" filter="url(#blur40)"/>
    <!-- repisa con luz -->
    <rect x="560" y="120" width="170" height="6" rx="3" fill="#252D44"/>
    <rect x="575" y="98" width="22" height="22" rx="3" fill="#2B3349"/><rect x="603" y="92" width="16" height="28" rx="3" fill="#323B55"/>
    <circle cx="700" cy="108" r="12" fill="#1E2538" stroke="#323B55" stroke-width="2"/>

    <!-- silla -->
    <g class="obj" data-cat="sillas-gamer">
      <rect x="36" y="230" width="100" height="190" rx="36" fill="#1E2638" stroke="#323B55" stroke-width="2"/>
      <rect x="56" y="246" width="60" height="26" rx="12" fill="#2A3350"/>
      <path d="M70 284 v118 M102 284 v118" stroke="var(--glow)" stroke-width="4" stroke-linecap="round" class="led" opacity=".85"/>
      <rect x="22" y="416" width="128" height="30" rx="14" fill="#262E45" stroke="#323B55" stroke-width="2"/>
      <rect x="14" y="380" width="14" height="44" rx="6" fill="#1A2031"/><rect x="144" y="380" width="14" height="44" rx="6" fill="#1A2031"/>
      <rect x="80" y="446" width="12" height="74" fill="#151A28"/>
      <path d="M86 520 L30 560 M86 520 L142 560 M86 520 L86 566" stroke="#1A2031" stroke-width="8" stroke-linecap="round"/>
      <circle cx="30" cy="566" r="7" fill="#0F131E"/><circle cx="142" cy="566" r="7" fill="#0F131E"/><circle cx="86" cy="572" r="7" fill="#0F131E"/>
    </g>

    <!-- escritorio -->
    <path d="M160 360 H780 L795 410 H150 Z" fill="url(#deskTop)"/>
    <rect x="150" y="410" width="645" height="14" fill="#191F31"/>
    <rect x="172" y="424" width="14" height="176" fill="#121726"/><rect x="758" y="424" width="14" height="176" fill="#121726"/>
    <path d="M156 428 H790" stroke="var(--glow)" stroke-width="10" opacity=".55" filter="url(#blur6)" class="led"/>
    <path d="M156 427 H790" stroke="var(--glow)" stroke-width="2.5" class="led"/>

    <!-- portátil -->
    <g class="obj" data-cat="portatiles">
      <rect x="186" y="286" width="96" height="76" rx="5" fill="#11151F" stroke="#3A4560" stroke-width="2"/>
      <g clip-path="url(#lapClip)"><rect x="192" y="292" width="84" height="64" fill="#13203A"/>
        <path d="M192 340 L215 318 L235 334 L255 312 L276 336 V356 H192Z" fill="#1F3B66"/><circle cx="252" cy="306" r="6" fill="var(--glow)" class="led" opacity=".8"/></g>
      <path d="M176 362 H292 L300 370 H168 Z" fill="#2B3349" stroke="#3A4560" stroke-width="1.5"/>
    </g>

    <!-- micrófono -->
    <g class="obj" data-cat="microfonos">
      <ellipse cx="312" cy="367" rx="16" ry="4" fill="#1A2031"/>
      <rect x="310" y="328" width="4" height="40" fill="#2B3349"/>
      <rect x="301" y="288" width="22" height="44" rx="11" fill="#2B3349" stroke="#46526E" stroke-width="2"/>
      <path d="M305 298 h14 M305 304 h14 M305 310 h14 M305 316 h14" stroke="#1A2031" stroke-width="2"/>
      <circle cx="312" cy="324" r="2.5" fill="var(--glow)" class="led"/>
    </g>

    <!-- monitor -->
    <g class="obj" data-cat="monitores">
      <rect x="340" y="120" width="250" height="160" rx="8" fill="#0D111B" stroke="#3A4560" stroke-width="3"/>
      <g clip-path="url(#screenClip)">
        <rect x="348" y="128" width="234" height="144" fill="url(#sky)"/>
        <circle cx="465" cy="216" r="34" fill="url(#sun)"/>
        <path d="M465 190 h-40 M465 200 h-44 M465 210 h-46" stroke="none"/>
        <g fill="#1B1446"><rect x="420" y="214" width="90" height="3"/><rect x="420" y="222" width="90" height="4"/><rect x="420" y="231" width="90" height="5"/></g>
        <path d="M348 236 L388 206 L414 226 L440 200 L470 236 L500 210 L528 230 L556 204 L582 232 V272 H348Z" fill="#2A1752"/>
        <path d="M348 250 H582" stroke="#FF5FA2" stroke-width="1.5" opacity=".8"/>
        <g stroke="#FF5FA2" stroke-width="1" opacity=".55"><path d="M465 250 L380 272 M465 250 L420 272 M465 250 L465 272 M465 250 L510 272 M465 250 L550 272"/><path d="M348 260 H582 M348 268 H582"/></g>
      </g>
      <rect x="455" y="280" width="20" height="74" fill="url(#metal)"/>
      <path d="M420 366 H510 L500 354 H430 Z" fill="#2B3349" stroke="#3A4560" stroke-width="1.5"/>
    </g>

    <!-- cámara web -->
    <g class="obj" data-cat="camaras-web">
      <rect x="448" y="104" width="34" height="17" rx="8.5" fill="#222A3C" stroke="#46526E" stroke-width="2"/>
      <circle cx="465" cy="112.5" r="4.5" fill="#06080E" stroke="var(--glow)" stroke-width="1.5" class="led"/>
    </g>

    <!-- diadema en soporte -->
    <g class="obj" data-cat="diademas">
      <ellipse cx="620" cy="367" rx="18" ry="4" fill="#1A2031"/>
      <rect x="618" y="300" width="4" height="67" fill="#2B3349"/><rect x="604" y="296" width="32" height="5" rx="2.5" fill="#2B3349"/>
      <path d="M599 338 C599 292, 641 292, 641 338" fill="none" stroke="#2E374D" stroke-width="7" stroke-linecap="round"/>
      <rect x="590" y="326" width="16" height="30" rx="7" fill="#262E45" stroke="#46526E" stroke-width="2"/>
      <rect x="634" y="326" width="16" height="30" rx="7" fill="#262E45" stroke="#46526E" stroke-width="2"/>
      <path d="M594 334 v14 M646 334 v14" stroke="var(--glow)" stroke-width="2.5" stroke-linecap="round" class="led"/>
    </g>

    <!-- torre (entra a componentes) -->
    <g class="obj" data-cat="__inside">
      <rect x="662" y="176" width="110" height="190" rx="7" fill="#121722" stroke="#3A4560" stroke-width="2.5"/>
      <rect x="670" y="186" width="66" height="170" rx="4" fill="#090C14" stroke="#262E45"/>
      ${fan(703, 216, 18)}${fan(703, 262, 18)}${fan(703, 308, 18)}
      <rect x="742" y="186" width="22" height="170" rx="3" fill="#161B28"/>
      <circle cx="753" cy="198" r="3.5" fill="var(--glow)" class="led"/>
      <path d="M747 214 h12 M747 220 h12 M747 226 h12" stroke="#262E45" stroke-width="2"/>
    </g>

    <!-- pad -->
    <g class="obj" data-cat="pad-mouse">
      <path d="M320 376 H676 L684 404 H312 Z" fill="#141927" stroke="#2C3449" stroke-width="1.5"/>
      <path d="M314 403 H683" stroke="var(--glow)" stroke-width="1.5" opacity=".7" class="led"/>
    </g>

    <!-- teclado -->
    <g class="obj" data-cat="teclados">
      <path d="M336 380 H548 L554 398 H330 Z" fill="#232B3E" stroke="#3A4560" stroke-width="1.5"/>
      <g stroke="#46526E" stroke-width="3.2" stroke-dasharray="7 2.6"><path d="M340 385.5 H544"/><path d="M338 390.5 H547"/><path d="M336 395 H550" stroke-dasharray="7 2.6 40 2.6 7 2.6"/></g>
      <path d="M332 399.5 H552" stroke="var(--glow)" stroke-width="2" class="led"/>
    </g>

    <!-- mouse -->
    <g class="obj" data-cat="mouse">
      <ellipse cx="620" cy="390" rx="13" ry="8.5" fill="#232B3E" stroke="#46526E" stroke-width="1.8"/>
      <path d="M620 382.5 v5" stroke="#0B0F18" stroke-width="2"/>
      <circle cx="620" cy="393.5" r="1.8" fill="var(--glow)" class="led"/>
    </g>
  </svg>`;

  const inside = `
  <svg class="scene-svg" viewBox="${VB}" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
    ${defs}
    <ellipse class="glow-blob" cx="400" cy="320" rx="320" ry="220" fill="var(--glow)" opacity=".3" filter="url(#blur40)"/>
    <g class="obj" data-cat="cases">
      <rect x="150" y="76" width="520" height="508" rx="14" fill="#0D111C" stroke="#3A4560" stroke-width="3"/>
      <path d="M606 140 v380 M622 140 v380 M638 140 v380 M654 140 v380" stroke="#1C2335" stroke-width="5" stroke-linecap="round"/>
    </g>
    <g class="obj" data-cat="boards">
      <rect x="196" y="130" width="390" height="306" rx="6" fill="#18202F" stroke="#34405A" stroke-width="2"/>
      <g stroke="#26314A" stroke-width="1.5" fill="none"><path d="M210 150 h60 v40 M520 150 v60 h40 M560 260 h-40 v60 M220 420 v-30 h80"/><circle cx="550" cy="400" r="6"/><circle cx="530" cy="400" r="6"/></g>
      <rect x="500" y="150" width="60" height="40" rx="3" fill="#1F293D" stroke="#34405A"/>
    </g>
    <g class="obj" data-cat="refrigeracion">
      <rect x="210" y="88" width="360" height="30" rx="5" fill="#141A28" stroke="#3A4560" stroke-width="2"/>
      ${fan(270, 103, 11)}${fan(390, 103, 11)}${fan(510, 103, 11)}
      <path d="M322 196 C 300 160, 300 130, 300 118 M358 196 C 380 160, 380 130, 380 118" stroke="#2B3349" stroke-width="6" fill="none" stroke-linecap="round"/>
    </g>
    <g class="obj" data-cat="procesadores">
      <rect x="296" y="180" width="88" height="88" rx="6" fill="#26304A" stroke="#4A5775" stroke-width="2"/>
      <circle cx="340" cy="224" r="28" fill="#10141F" stroke="var(--glow)" stroke-width="3" class="led"/>
      <text x="340" y="229" text-anchor="middle" font-size="13" font-weight="700" fill="var(--glow)" font-family="sans-serif" class="led">VIVA</text>
    </g>
    <g class="obj" data-cat="memoria-ram">
      ${[408, 424, 440, 456].map(x => `<rect x="${x}" y="160" width="10" height="112" rx="2" fill="#26304A" stroke="#4A5775"/><rect x="${x}" y="160" width="10" height="10" rx="2" fill="var(--glow)" class="led"/>`).join("")}
    </g>
    <g class="obj" data-cat="tarjetas-graficas">
      <rect x="204" y="300" width="350" height="66" rx="7" fill="#212A3E" stroke="#4A5775" stroke-width="2"/>
      ${fan(266, 333, 23)}${fan(348, 333, 23)}${fan(430, 333, 23)}
      <path d="M480 312 h62" stroke="var(--glow)" stroke-width="3" stroke-linecap="round" class="led"/>
      <text x="511" y="350" text-anchor="middle" font-size="11" font-weight="700" fill="#7A86A3" font-family="sans-serif">RTX</text>
    </g>
    <g class="obj" data-cat="almacenamiento">
      <rect x="400" y="390" width="96" height="16" rx="3" fill="#26304A" stroke="#4A5775"/>
      <path d="M410 398 h40" stroke="#7A86A3" stroke-width="2"/><circle cx="486" cy="398" r="2.5" fill="var(--glow)" class="led"/>
    </g>
    <g class="obj" data-cat="fuentes-de-poder">
      <rect x="196" y="460" width="250" height="100" rx="7" fill="#161D2C" stroke="#34405A" stroke-width="2"/>
      <circle cx="321" cy="510" r="36" fill="#0B0F18" stroke="#34405A" stroke-width="2"/>
      <g stroke="#26314A" stroke-width="2"><circle cx="321" cy="510" r="26" fill="none"/><circle cx="321" cy="510" r="16" fill="none"/><path d="M285 510 h72 M321 474 v72"/></g>
      <text x="420" y="545" text-anchor="end" font-size="11" font-weight="700" fill="#7A86A3" font-family="sans-serif">80+</text>
    </g>
  </svg>`;

  /* Puntos tocables (en coordenadas del viewBox) */
  const spots = {
    desk: [
      { cat: "monitores", x: 465, y: 196, label: "Monitores" },
      { cat: "camaras-web", x: 465, y: 98, label: "Cámaras web" },
      { cat: "portatiles", x: 234, y: 318, label: "Portátiles" },
      { cat: "microfonos", x: 312, y: 300, label: "Micrófonos" },
      { cat: "sillas-gamer", x: 86, y: 330, label: "Sillas" },
      { cat: "diademas", x: 620, y: 318, label: "Diademas" },
      { cat: "__inside", x: 717, y: 262, label: "Componentes" },
      { cat: "teclados", x: 442, y: 389, label: "Teclados" },
      { cat: "mouse", x: 620, y: 389, label: "Mouse" },
      { cat: "pad-mouse", x: 324, y: 397, label: "Pad mouse" },
    ],
    inside: [
      { cat: "refrigeracion", x: 390, y: 103, label: "Refrigeración" },
      { cat: "procesadores", x: 300, y: 262, label: "Procesadores" },
      { cat: "memoria-ram", x: 436, y: 216, label: "Memoria RAM" },
      { cat: "boards", x: 530, y: 240, label: "Boards" },
      { cat: "tarjetas-graficas", x: 348, y: 333, label: "Tarjetas gráficas" },
      { cat: "almacenamiento", x: 448, y: 398, label: "Almacenamiento" },
      { cat: "fuentes-de-poder", x: 321, y: 510, label: "Fuentes de poder" },
      { cat: "cases", x: 630, y: 330, label: "Cases" },
    ],
  };
  // origen del zoom al entrar a la torre (en % del escenario)
  const towerOrigin = { x: 717 / 800 * 100, y: (271 - 60) / 540 * 100 };
  const pct = s => ({ left: s.x / 800 * 100, top: (s.y - 60) / 540 * 100 });

  window.SCENE = { desk, inside, spots, pct, towerOrigin };
})();
