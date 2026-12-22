// Malé kreslené ikony kuchařky, výzev a úspěchů. Všechny 24×24, modrý obrys jako lem smaltu.
const obr = (vnitrek) => `<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="#1f4e8c" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">${vnitrek}</g></svg>`;
const B = '#fff', Z = '#ffc53d', C = '#d7263d', M = '#8fb7e8', H = '#d99a4e', R = '#ffb3d1', G = '#7bc98a';
export const IKONY = {
  hvezda: obr(`<path fill="${Z}" stroke="#b97b00" d="m12 2.5 2.9 6.2 6.6.8-4.9 4.6 1.3 6.7L12 17.5l-5.9 3.3 1.3-6.7L2.5 9.5l6.6-.8z"/>`),
  kniha: obr(`<path fill="${C}" d="M4 5.5C4 4 5 3 6.5 3H20v15H6.5C5 18 4 19 4 20.5z"/><path fill="${B}" d="M20 18v3H6.5a2.5 2.5 0 0 1 0-3"/><path stroke="#fff" d="M9 7.5h7M9 11h5"/>`),
  brouk: obr(`<path d="M7.5 10 4 8M7 14H3M8 18l-3 2.5M16.5 10 20 8M17 14h4M16 18l3 2.5M10 5.5 8.5 3M14 5.5 15.5 3"/><path fill="#2f3b52" d="M8.5 9a3.5 3.5 0 0 1 7 0z"/><path fill="${C}" d="M12 9c4 0 5.5 2.5 5.5 6s-2.5 6.5-5.5 6.5S6.5 18.5 6.5 15 8 9 12 9z"/><path d="M12 9v12.5"/><path stroke-width="2.6" d="M9.4 13.2h.01M14.6 13.2h.01M9.6 17.4h.01M14.4 17.4h.01"/>`),
  prodluzka: obr(`<path d="M3 20c4 1 6-1 5-4s1-5 4-4"/><rect x="11" y="6" width="10" height="9" rx="2.5" fill="${B}"/><path d="M14.5 9v2.5M17.5 9v2.5M16 3v3"/>`),
  brousek: obr(`<path fill="#d5dde8" d="M14 2c4 3 5 8 1 13h-4L9 13z"/><path fill="${H}" d="m9 13 3 3-5 5.5L3.5 18z"/>`),
  lesk: obr(`<circle cx="10.5" cy="13.5" r="8" fill="${B}"/><circle cx="10.5" cy="13.5" r="4.3" fill="#eaf1fb"/><path fill="${Z}" stroke="#b97b00" stroke-width="1.2" d="m18.5 1.5 1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2z"/>`),
  stolicka: obr(`<path fill="${H}" d="M4 7h16v3.5H4z"/><path d="M6.5 10.5 4.5 21M17.5 10.5l2 10.5M5.7 16h12.6"/><path stroke="${C}" d="M12 5V1.5M10 3.2l2-1.9 2 1.9"/>`),
  cukrenka: obr(`<path fill="${B}" d="M4 10h16c0 6-2 11-5 11H9c-3 0-5-5-5-11z"/><path fill="${M}" d="M5.5 10c1-3.5 3.5-5 6.5-5s5.5 1.5 6.5 5z"/><circle cx="12" cy="3.5" r="1.5" fill="${B}"/><path d="M8 14.5h8"/>`),
  lahve: obr(`<path fill="${G}" d="M9 2h4v5c2 1.5 3 3 3 5v8.5H6V12c0-2 1-3.5 3-5z"/><path fill="${B}" d="M6 13h10v4H6z"/><path stroke="${C}" d="M19 16.5a4 4 0 0 1-1 4.5M21 18.5 19 16l-2.5 1.5"/>`),
  sirup: obr(`<path fill="${B}" d="M5 7h12v12.5c0 1-1 2-2 2H7c-1 0-2-1-2-2z"/><path fill="${H}" d="M5 13c2-1.5 4 1.5 6 0s4 1.5 6 0v6.5c0 1-1 2-2 2H7c-1 0-2-1-2-2z"/><path fill="${C}" d="M4 3h14v4H4z"/><path d="M20 10v7"/><circle cx="20" cy="19" r="1.6" fill="${H}"/>`),
  budik: obr(`<circle cx="12" cy="13.5" r="7.5" fill="${B}"/><path d="M12 9.5v4l3 2M6 20l-2 2M18 20l2 2"/><path fill="${C}" d="M3 8a3.5 3.5 0 0 1 5-4zM21 8a3.5 3.5 0 0 0-5-4z"/>`),
  med: obr(`<path fill="${Z}" d="M5 9h14c2 4 2 8 0 12H5c-2-4-2-8 0-12z"/><path fill="${B}" d="M5 5h14v4H5z"/><path fill="${B}" d="M8 13h8v4.5H8z"/><path d="M10 15.2h4"/>`),
  letak: obr(`<path fill="${C}" d="M11.5 2.5H21V12l-9.5 9.5L2.5 12z"/><circle cx="17" cy="7" r="1.5" fill="${B}"/><path stroke="#fff" d="m9 11.5 4 4M8.5 15.3h.01M13.2 11h.01" stroke-width="2"/>`),
  poleva_l: obr(`<path fill="${H}" d="M3 13h18v8H3z"/><path fill="${R}" d="M3 8.5C3 6 7 4 12 4s9 2 9 4.5V15c0 2-3 2-3 0s-2.5-2-2.5 0v2.5c0 2-3 2-3 0V15c0-2-3-2-3 0s-3 2-3 0-3.5-1-3.5-1z"/>`),
  kousek: obr(`<path fill="#f0c27a" d="M2 12 21 7v13H2z"/><path fill="${C}" stroke-width="1" d="M2 15.2h19v2H2z"/><path fill="${B}" d="M2 12C5 5 14 3 21 7v3L2 14.5z"/><circle cx="12" cy="4.5" r="2.4" fill="${C}"/>`),
  ubrus: obr(`<path fill="${B}" d="M4 4h16l2 15c-2 2-3-1-5 0s-3 2-5 0-3 1-5 0-3 2-5 0z"/><path fill="${M}" stroke-width="1" d="M9.3 4h5.4l.6 5H8.7zM3.3 9h5.4l-.7 5H2.7zM15.3 9h5.4l.6 5H16zM8 14h8l.4 5c-1.5 0-3 1.5-4.4 0-1.5-1.5-3 1-4.5 0z"/>`),
  korpus: obr(`<path d="M8 6c-1.5-1.5 1.5-2 0-4M12 6c-1.5-1.5 1.5-2 0-4M16 6c-1.5-1.5 1.5-2 0-4"/><path fill="${H}" d="M4 11c0-1.5 1-2.5 2.5-2.5h11C19 8.5 20 9.5 20 11v5H4z"/><path fill="#c3cddb" d="M2.5 16h19l-2 5h-15z"/>`),
  mandle: obr(`<path fill="${Z}" d="M5 9 3.5 3 8 6l4-4.5L16 6l4.5-3L19 9z"/><path fill="#7a5aa8" d="M5 9h14v5c0 4.5-3 7.5-7 7.5S5 18.5 5 14z"/><path stroke="#fff" d="m9 12 1.5 1.5M15 12l-1.5 1.5M9.5 17.5c1.5-1 3.5-1 5 0"/>`),
  poklop: obr(`<path fill="#dcebfa" d="M3.5 18C3.5 10 7 5.5 12 5.5s8.5 4.5 8.5 12.5z"/><circle cx="12" cy="3.8" r="1.7" fill="${B}"/><path fill="${R}" d="M8.5 18v-3.5c1-2 6-2 7 0V18z"/><path fill="${B}" d="M2 18h20l-2 3H4z"/><path stroke="#fff" d="M7 13c.5-2 1.5-3.5 3-4.5"/>`),
};
