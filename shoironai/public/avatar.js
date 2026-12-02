// Draws a poet portrait as SVG. Parts with classes (head, eye, mouth, body)
// are animated by style.css and app.js (breathing, blinking, speaking).

export function avatarSVG(poet, uid = poet.id) {
  const L = poet.look;
  const id = (s) => `${uid}-${s}`;

  const eyes =
    L.eyes === "closed"
      ? `<path d="M79 91 Q86 95 93 91" stroke="#4a2e20" stroke-width="2" fill="none" stroke-linecap="round"/>
         <path d="M107 91 Q114 95 121 91" stroke="#4a2e20" stroke-width="2" fill="none" stroke-linecap="round"/>`
      : `<g class="eye"><ellipse cx="86" cy="91" rx="6.5" ry="3.8" fill="#f6efe6"/><circle cx="86.5" cy="91" r="2.9" fill="#2b1a10"/><circle cx="87.4" cy="90" r="0.9" fill="#fff"/></g>
         <g class="eye"><ellipse cx="114" cy="91" rx="6.5" ry="3.8" fill="#f6efe6"/><circle cx="113.5" cy="91" r="2.9" fill="#2b1a10"/><circle cx="114.4" cy="90" r="0.9" fill="#fff"/></g>`;

  const wrinkles =
    L.age === "old"
      ? `<g stroke="${L.skinShade}" stroke-width="1" fill="none" opacity=".7">
           <path d="M78 98 Q86 101 93 98"/><path d="M107 98 Q114 101 122 98"/>
           <path d="M84 70 Q100 66 116 70"/><path d="M87 75 Q100 72 113 75"/>
         </g>`
      : `<g stroke="${L.skinShade}" stroke-width="1" fill="none" opacity=".5"><path d="M80 98 Q86 100 92 98"/><path d="M108 98 Q114 100 120 98"/></g>`;

  const beardShapes = {
    long: "M63 98 Q64 140 80 165 Q100 196 120 165 Q136 140 137 98 Q133 124 119 130 Q109 126 100 128 Q91 126 81 130 Q67 124 63 98Z",
    full: "M62 96 Q62 136 78 155 Q100 176 122 155 Q138 136 138 96 Q134 123 119 130 Q109 126 100 128 Q91 126 81 130 Q66 123 62 96Z",
    neat: "M66 104 Q68 132 82 145 Q100 158 118 145 Q132 132 134 104 Q130 124 118 130 Q109 127 100 129 Q91 127 82 130 Q70 124 66 104Z",
    round: "M63 98 Q60 136 76 154 Q100 174 124 154 Q140 136 137 98 Q134 123 119 130 Q109 126 100 128 Q91 126 81 130 Q66 123 63 98Z",
  };
  const beard = L.beard
    ? `<path d="${beardShapes[L.beard]}" fill="${L.beardColor}"/>
       <g stroke="#00000018" stroke-width="1" fill="none"><path d="M90 140 Q92 155 96 165"/><path d="M110 140 Q108 155 104 165"/><path d="M100 135 L100 170"/></g>`
    : "";
  const mustache = L.mustache === "thin"
    ? `<path d="M89 119 Q95 115.5 100 117 Q105 115.5 111 119 Q105 119.5 100 118.6 Q95 119.5 89 119Z" fill="${L.beardColor}"/>`
    : L.beard || L.mustache
    ? `<path d="M83 121 Q91 113 100 117 Q109 113 117 121 Q109 122 100 119.5 Q91 122 83 121Z" fill="${L.beardColor}"/>`
    : "";
  const browW = L.heavyBrows ? 4.6 : 3.2;
  const glasses = L.glasses
    ? `<g stroke="${L.glasses}" stroke-width="1.8" fill="#ffffff10">
         <circle cx="86" cy="91" r="9"/><circle cx="114" cy="91" r="9"/>
         <path d="M95 90 Q100 87 105 90" fill="none"/><path d="M77 89 L64 86" fill="none"/><path d="M123 89 L136 86" fill="none"/>
       </g>`
    : "";

  let headwear = "";
  if (L.turbanStyle === "round") {
    headwear = `<ellipse cx="100" cy="56" rx="44" ry="25" fill="${L.turban}"/>
      <g stroke="#00000022" stroke-width="1.6" fill="none"><path d="M58 60 Q100 40 142 58"/><path d="M60 68 Q100 50 140 66"/><path d="M66 46 Q100 64 136 48"/></g>`;
  } else if (L.turbanStyle === "big") {
    headwear = `<ellipse cx="100" cy="52" rx="52" ry="31" fill="${L.turban}"/>
      <g stroke="#00000022" stroke-width="1.8" fill="none"><path d="M51 58 Q100 32 149 56"/><path d="M53 68 Q100 44 147 66"/><path d="M60 40 Q100 66 142 42"/><path d="M70 30 Q100 50 130 30"/></g>`;
  } else if (L.turbanStyle === "tall") {
    headwear = `<path d="M78 58 Q76 18 100 12 Q124 18 122 58Z" fill="${L.cap}"/>
      <ellipse cx="100" cy="62" rx="43" ry="18" fill="${L.turban}"/>
      <g stroke="#00000022" stroke-width="1.5" fill="none"><path d="M59 64 Q100 50 141 64"/><path d="M62 70 Q100 56 138 70"/></g>`;
  } else if (L.turbanStyle === "scarf") {
    // Headscarf framing the face (evenodd cuts out the face opening)
    headwear = `<path fill-rule="evenodd" fill="${L.turban}" d="M52 104 Q46 32 100 28 Q154 32 148 104 Q152 152 136 180 L64 180 Q48 152 52 104Z M100 56 C78 56 66 72 66 96 C66 124 82 140 100 140 C118 140 134 124 134 96 C134 72 122 56 100 56Z"/>
      <path d="M66 92 C66 70 80 56 100 56 C120 56 134 70 134 92" stroke="${L.trim || "#00000033"}" stroke-width="2.5" fill="none"/>
      <g stroke="#00000022" stroke-width="1.5" fill="none"><path d="M58 120 Q62 150 72 176"/><path d="M142 120 Q138 150 128 176"/></g>`;
  } else if (L.turbanStyle === "toqi") {
    // Tajik skullcap (тоқӣ) with the white "chusti" pattern, worn small and pushed back
    // so the high forehead shows; short hair left only above the ears.
    const hair = L.hair
      ? `<path d="M63 96 Q61 80 66 72 L69 94Z" fill="${L.hair}"/><path d="M137 96 Q139 80 134 72 L131 94Z" fill="${L.hair}"/>`
      : "";
    headwear = `${hair}<path d="M71 58 Q71 34 100 32 Q129 34 129 58 Q100 50 71 58Z" fill="${L.turban}"/>
      <path d="M71 58 Q100 50 129 58" stroke="#3a3a3a" stroke-width="2" fill="none"/>
      <g fill="none" stroke="#f3efe6" stroke-width="1.5" stroke-linecap="round">
        <path d="M81 50 q4 -6 8 0"/><path d="M96 45 q4 -6 8 0"/><path d="M111 50 q4 -6 8 0"/>
        <circle cx="85" cy="53.5" r="1.2"/><circle cx="100" cy="48.5" r="1.2"/><circle cx="115" cy="53.5" r="1.2"/>
      </g>`;
  } else if (L.hairStyle === "shaggy") {
    // Thick dark hair with a fringe over the forehead, covering the tops of the ears
    headwear = `<path d="M58 104 Q50 50 100 40 Q150 50 142 104 Q140 84 134 76 Q126 70 118 74 Q108 66 96 72 Q84 66 74 76 Q64 80 58 104Z" fill="${L.hair}"/>
      <path d="M66 80 Q78 60 104 62 Q122 63 132 76 Q118 70 108 78 Q98 70 88 80 Q78 74 66 80Z" fill="${L.hair}"/>
      <g stroke="#ffffff14" stroke-width="1.2" fill="none"><path d="M76 56 Q92 50 110 54"/><path d="M70 66 Q90 58 120 62"/></g>`;
  } else if (L.hair) {
    headwear = `<path d="M63 92 Q58 48 100 44 Q142 48 137 92 Q134 66 118 60 Q100 56 82 60 Q66 66 63 92Z" fill="${L.hair}"/>
      <path d="M63 92 Q62 80 66 72 L68 90Z" fill="${L.hairGrey}"/><path d="M137 92 Q138 80 134 72 L132 90Z" fill="${L.hairGrey}"/>`;
  }

  const plaid = L.plaid
    ? `<g stroke="${L.plaid}" stroke-width="2" opacity=".8"><path d="M90 160 L90 190"/><path d="M100 160 L100 196"/><path d="M110 160 L110 190"/><path d="M86 168 L114 168"/><path d="M89 178 L111 178"/><path d="M93 188 L107 188"/></g>`
    : "";
  const clothes = L.tunic
    ? `<path d="M18 230 C 22 178, 58 156, 100 156 C 142 156, 178 178, 182 230 Z" fill="${L.robe}"/>
       <path d="M82 150 Q100 162 118 150 L119 162 Q100 172 81 162Z" fill="${L.robe}" stroke="#00000040" stroke-width="1.2"/>
       <path d="M100 168 L100 230" stroke="#00000045" stroke-width="2"/>
       <g fill="#1a1a1a"><circle cx="104" cy="182" r="2.4"/><circle cx="104" cy="200" r="2.4"/><circle cx="104" cy="218" r="2.4"/></g>
       <path d="M40 200 Q60 190 70 230" stroke="#00000022" stroke-width="2" fill="none"/><path d="M160 200 Q140 190 130 230" stroke="#00000022" stroke-width="2" fill="none"/>`
    : L.suit
    ? `<path d="M18 230 C 22 178, 58 158, 100 158 C 142 158, 178 178, 182 230 Z" fill="${L.robe}"/>
       <path d="M84 158 L100 196 L116 158Z" fill="${L.trim}"/>${plaid}
       ${L.tie === false ? "" : `<path d="M96 164 L104 164 L106 196 L100 206 L94 196Z" fill="#7a1f2b"/>`}
       <path d="M84 158 L100 196 L72 178Z" fill="#00000030"/><path d="M116 158 L100 196 L128 178Z" fill="#00000030"/>
       ${L.leather ? `<path d="M40 196 Q70 186 78 176" stroke="#ffffff18" stroke-width="3" fill="none"/><path d="M160 196 Q130 186 122 176" stroke="#ffffff18" stroke-width="3" fill="none"/>` : ""}`
    : `<path d="M18 230 C 22 176, 58 154, 100 154 C 142 154, 178 176, 182 230 Z" fill="${L.robe}"/>
       <path d="M80 156 Q100 210 120 156" stroke="${L.trim}" stroke-width="5" fill="none"/>
       <path d="M40 200 Q60 190 70 230" stroke="#00000022" stroke-width="2" fill="none"/><path d="M160 200 Q140 190 130 230" stroke="#00000022" stroke-width="2" fill="none"/>`;

  return `<svg class="av" viewBox="0 0 200 230" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${poet.nameEn}">
  <defs>
    <radialGradient id="${id("face")}" cx="45%" cy="40%" r="65%">
      <stop offset="0%" stop-color="${L.skin}"/><stop offset="100%" stop-color="${L.skinShade}"/>
    </radialGradient>
  </defs>
  <g class="body">
    ${clothes}
    <rect x="88" y="122" width="24" height="38" rx="8" fill="${L.skinShade}"/>
  </g>
  <g class="head">
    <ellipse cx="63" cy="98" rx="6" ry="11" fill="${L.skinShade}"/>
    <ellipse cx="137" cy="98" rx="6" ry="11" fill="${L.skinShade}"/>
    <ellipse cx="100" cy="94" rx="37" ry="45" fill="url(#${id("face")})"/>
    ${wrinkles}
    <path d="M77 83 Q86 78 94 82" stroke="${L.brow}" stroke-width="${browW}" fill="none" stroke-linecap="round"/>
    <path d="M106 82 Q114 78 123 83" stroke="${L.brow}" stroke-width="${browW}" fill="none" stroke-linecap="round"/>
    ${eyes}
    <path d="M100 92 Q95 108 98 112 Q101 114 106 111" stroke="${L.skinShade}" stroke-width="2" fill="none" stroke-linecap="round"/>
    <ellipse cx="82" cy="108" rx="7" ry="4" fill="#c0604a" opacity=".12"/><ellipse cx="118" cy="108" rx="7" ry="4" fill="#c0604a" opacity=".12"/>
    ${beard}
    <ellipse class="mouth" cx="100" cy="123" rx="7" ry="1.6" fill="#3a1b16"/>
    ${mustache}
    ${glasses}
    ${headwear}
  </g>
</svg>`;
}
