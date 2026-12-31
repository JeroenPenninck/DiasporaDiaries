// Small drawings for the scenes (formats/scene.js) and the suitcase (formats/pack.js). Our own
// illustrations, not historical images; the label beside each one says what it is.
const L = 'stroke="#4a3523" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"';
const A = {
  // the table
  aubergine: `<path d="M40 20c8 6 10 20 2 29s-24 8-27-1c-3-10 9-12 14-20 2-4 5-9 11-8z" fill="#5a3168" ${L}/><path d="M36 21c1-6 6-10 11-10-1 5 0 8 3 11-5 3-10 2-14-1z" fill="#5d8a4c" ${L}/>`,
  pomegranate: `<circle cx="32" cy="36" r="17" fill="#b8323a" ${L}/><path d="M26 20l-2-9 5 4 3-6 3 6 5-4-2 9z" fill="#c9533f" ${L}/><path d="M32 28c7 0 10 5 9 10s-7 8-11 6-6-15 2-16z" fill="#f3d9b0" ${L}/><g fill="#c22b3a"><circle cx="32" cy="33" r="2"/><circle cx="37" cy="36" r="2"/><circle cx="31" cy="39" r="2"/><circle cx="36" cy="41" r="2"/></g>`,
  chickpeas: `<g fill="#dfbd74" ${L}><circle cx="22" cy="28" r="5"/><circle cx="32" cy="25" r="5"/><circle cx="42" cy="28" r="5"/><circle cx="27" cy="31" r="5"/><circle cx="37" cy="31" r="5"/></g><path d="M10 33h44c0 12-9 20-22 20S10 45 10 33z" fill="#3f7f93" ${L}/><path d="M15 40h34" stroke="#f3e2b8" stroke-width="2"/>`,
  olives: `<path d="M10 16c16 2 30 10 42 28" fill="none" ${L}/><path d="M20 18c6-8 14-8 18-6-4 6-10 8-18 6zM36 27c8-6 15-4 19-1-6 5-12 5-19 1z" fill="#7f9a55" ${L}/><ellipse cx="22" cy="30" rx="6" ry="8" fill="#5f6f2f" ${L}/><ellipse cx="34" cy="42" rx="6" ry="8" fill="#3d3a2a" ${L}/><ellipse cx="48" cy="52" rx="6" ry="7" fill="#5f6f2f" ${L}/>`,
  tomato: `<path d="M32 21c14-5 23 3 22 14-1 12-11 18-22 18s-21-6-22-18c-1-11 8-19 22-14z" fill="#d8402b" ${L}/><path d="M32 22l-9-6 8 1 1-7 2 7 8-1-9 6 5 5-6-3-6 3z" fill="#4f8a45" ${L}/>`,
  bread: `<path d="M8 40c0-13 11-20 24-20s24 7 24 20c0 6-5 8-10 8H18c-5 0-10-2-10-8z" fill="#c98f4a" ${L}/><path d="M22 26l5 9M32 24l5 9M42 27l4 8" stroke="#f0d6a0" stroke-width="2.4" stroke-linecap="round"/>`,
  // the house
  tablecloth: `<path d="M8 22h48l4 8H4z" fill="#fffdf6" ${L}/><path d="M4 30h56v14l-7-4-7 4-7-4-7 4-7-4-7 4-7-4-7 4z" fill="#f4ecd9" ${L}/><path d="M12 44v12M52 44v12" ${L} fill="none"/>`,
  shirt: `<path d="M22 12l10 5 10-5 14 9-6 10-6-3v26H20V28l-6 3-6-10z" fill="#fffdf6" ${L}/><path d="M26 14c1 5 11 5 12 0M32 20v12" fill="none" ${L}/>`,
  blessing: `<circle cx="42" cy="40" r="8" fill="#e2b98f" ${L}/><path d="M30 60c0-8 5-12 12-12s12 4 12 12z" fill="#7a8fb0" ${L}/><path d="M34 38c0-8 16-8 16 0" fill="#5a3d28" ${L}/><path d="M4 18l16-4 12 10 14 3c3 1 3 5 0 5l-16 1-10-5-16 2z" fill="#e2b98f" ${L}/><path d="M2 14l12-2 4 16-14 4z" fill="#8e3d20" ${L}/>`,
  crucifix: `<path d="M28 6h8v14h14v8H36v30h-8V28H14v-8h14z" fill="#8a5a30" ${L}/>`,
  ham: `<path d="M40 10c12 4 16 20 6 32-7 8-18 9-24 5s-6-12-1-20S30 7 40 10z" fill="#b65a4a" ${L}/><path d="M24 44l-9 9" stroke="#f0e2c4" stroke-width="6" stroke-linecap="round"/><path d="M43 12V4" ${L}/><path d="M36 18c6-2 10 2 9 10" fill="none" stroke="#f3d5b5" stroke-width="3" stroke-linecap="round"/>`,
  guitar: `<path d="M24 34c4-4 5-8 10-8 6 0 10 4 10 9 0 4-4 6-8 10 0 8-6 14-13 14S11 53 11 46s6-9 13-12z" fill="#c98a45" ${L}/><circle cx="27" cy="43" r="5" fill="#4a3523"/><path d="M36 30L54 8M51 6l6 5" stroke="#4a3523" stroke-width="4" stroke-linecap="round"/>`,
  // the suitcase
  clothes: `<path d="M12 40h40v12H12z" fill="#8fa3b8" ${L}/><path d="M14 28h36v12H14z" fill="#d9c9a6" ${L}/><path d="M12 16h40v12H12z" fill="#a85f48" ${L}/><path d="M26 16v12M38 28v12M24 40v12" ${L}/>`,
  notes: `<path d="M8 24l42-6 4 24-42 6z" fill="#b9c9a0" ${L}/><path d="M12 20h42v24H12z" fill="#d5dfb8" ${L}/><circle cx="33" cy="32" r="8" fill="#f6f1dc" ${L}/><text x="33" y="36" text-anchor="middle" font-size="11" font-weight="bold" fill="#4a3523">20</text>`,
  jewellery: `<path d="M14 14c2 18 10 26 18 26s16-8 18-26" fill="none" stroke="#b58a2a" stroke-width="3"/><g fill="#e4c25c" ${L}><circle cx="19" cy="28" r="3.5"/><circle cx="25" cy="36" r="3.5"/><circle cx="39" cy="36" r="3.5"/><circle cx="45" cy="28" r="3.5"/></g><path d="M32 38l7 8-7 11-7-11z" fill="#b8323a" ${L}/>`,
  savings: `<path d="M32 8l24 12H8z" fill="#d9c9a6" ${L}/><path d="M12 24h6v20h-6zM29 24h6v20h-6zM46 24h6v20h-6z" fill="#f4ecd9" ${L}/><path d="M8 46h48v8H8z" fill="#d9c9a6" ${L}/>`,
  suitcase: `<path d="M24 20v-7h16v7" fill="none" stroke="#4a3523" stroke-width="3"/><path d="M8 20h48v32H8z" fill="#a8703f" ${L}/><path d="M18 20v32M46 20v32" stroke="#6d4524" stroke-width="4"/><path d="M29 32h6v6h-6z" fill="#e4c25c" ${L}/>`,
};

export const SCENE_ART = Object.keys(A);
export const sceneArt = (name) => `<svg class="scene-art" viewBox="0 0 64 64" aria-hidden="true">${A[name]}</svg>`;
