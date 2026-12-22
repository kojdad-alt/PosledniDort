// Mapy: stůl má sloupce × řádky políček. Cesta = políčka, kde se zatáčí (rohy se samy zaoblí). Vchod je první, dort poslední (všechny cesty končí u něj).
// prekazky: [sloupec, řádek, velikost, druh z kresleni/prekazky.js], ukazka: věže do pozadí menu [typ, sloupec, řádek, úroveň]. Vzhled je v data/prostreni.js.
// vlny: { číslo: vlna } přepíše vybrané vlny z jadro/vlny.js, odolnost: násobek výdrže hmyzu (krátká cesta = míň, dlouhá = víc).
// Pořadí map je pořadí kampaně, další se odemyká na předchozí (jadro/kampan.js).
export const MAPY = [
  {
    id: 'snidane', sloupcu: 22, radku: 13, cukr: 260, drobku: 20,
    cesty: [[[-1, 3], [6, 3], [6, 9], [11, 9], [11, 2], [16, 2], [16, 8], [19, 8]]],
    prekazky: [[2, 6, 1.6, 'talir'], [14, 11, 1.2, 'hrnek'], [8, 0, 0.8, 'slanka'], [20, 2, 1, 'jablko'], [0, 11, 1, 'cukrenka']],
    ukazka: [['peprenka', 5, 5, 2], ['zmrzlina', 8, 7, 1], ['toustovac', 13, 5, 2], ['mixer', 10, 7, 1], ['horak', 14, 3, 1], ['placacka', 17, 4, 1], ['peprenka', 18, 6, 1]],
  },
  { // dva vchody naproti sobě, společný je až konec u dortu
    id: 'piknik', sloupcu: 22, radku: 13, cukr: 320, drobku: 20, odolnost: 0.8,
    vlny: { // mravenčí zástupy z obou stran a hosté od limonády
      2: [['mravenec', 14, 0.8, 0]], 4: [['mravenec', 18, 0.55, 0]], 7: [['moucha', 6, 1.2, 0], ['mravenec', 16, 0.5, 3]], 10: [['srsen', 1, 1, 0], ['mravenec', 18, 0.6, 3]],
      14: [['mravenec', 44, 0.24, 0]], 15: [['rohac', 2, 1, 0], ['blecha', 16, 0.5, 6]], 20: [['srsen', 2, 5, 0], ['mravenec', 34, 0.32, 3], ['moucha', 12, 0.8, 9]],
    },
    cesty: [[[-1, 1], [4, 1], [4, 9], [8, 9], [8, 4], [11, 4], [11, 9]], [[22, 10], [18, 10], [18, 1], [14, 1], [14, 4], [11, 4], [11, 9]]],
    prekazky: [[1, 6, 1.7, 'kosik'], [20, 5, 1.4, 'meloun'], [9, 1, 0.8, 'termoska'], [6, 6, 1, 'jablko'], [15, 11, 1.3, 'chlebicky'], [21, 0, 0.8, 'limonada'], [6, 11, 0.8, 'limonada']],
    ukazka: [['peprenka', 13, 7, 2], ['mixer', 9, 6, 1], ['toustovac', 16, 5, 2], ['zmrzlina', 13, 4, 1], ['horak', 16, 3, 1], ['placacka', 12, 3, 1], ['peprenka', 16, 8, 1]],
  },
];
