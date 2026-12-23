// Mapy: stůl má sloupce × řádky políček. Cesta = políčka, kde se zatáčí (rohy se samy zaoblí). Vchod je první, dort poslední (všechny cesty končí u něj).
// prekazky: [sloupec, řádek, velikost, druh z kresleni/prekazky.js], ukazka: věže do pozadí menu [typ, sloupec, řádek, úroveň]. Vzhled je v data/prostreni.js.
// vlny: { číslo: vlna } přepíše vybrané vlny z jadro/vlny.js, odolnost: násobek výdrže hmyzu (krátká cesta = míň, dlouhá = víc).
// Pořadí map je pořadí kampaně, další se odemyká na předchozí (jadro/kampan.js).
export const MAPY = [
  {
    id: 'snidane', sloupcu: 22, radku: 13, cukr: 260, drobku: 20, odolnost: 1.5,
    cesty: [[[-1, 3], [6, 3], [6, 9], [11, 9], [11, 2], [16, 2], [16, 8], [19, 8]]],
    prekazky: [[2, 6, 1.6, 'talir'], [14, 11, 1.2, 'hrnek'], [8, 0, 0.8, 'slanka'], [20, 2, 1, 'jablko'], [0, 11, 1, 'cukrenka']],
    ukazka: [['peprenka', 5, 5, 2], ['zmrzlina', 8, 7, 1], ['toustovac', 13, 5, 2], ['mixer', 10, 7, 1], ['horak', 14, 3, 1], ['placacka', 17, 4, 1], ['peprenka', 18, 6, 1], ['popkorn', 13, 4, 1], ['med', 6, 6, 1], ['lednice', 14, 5, 1]],
  },
  { // dva vchody naproti sobě, společný je až konec u dortu
    id: 'piknik', sloupcu: 22, radku: 13, cukr: 320, drobku: 20, odolnost: 0.83,
    vlny: { // mravenčí zástupy z obou stran a hosté od limonády
      2: [['mravenec', 14, 0.8, 0]], 4: [['mravenec', 18, 0.55, 0]], 7: [['moucha', 6, 1.2, 0], ['mravenec', 16, 0.5, 3]], 10: [['srsen', 1, 1, 0], ['mravenec', 18, 0.6, 3]],
      14: [['mravenec', 44, 0.24, 0]], 15: [['rohac', 2, 1, 0], ['blecha', 16, 0.5, 6]], 20: [['srsen', 2, 10, 0], ['mravenec', 34, 0.32, 3], ['moucha', 8, 0.9, 12]],
    },
    cesty: [[[-1, 1], [4, 1], [4, 9], [8, 9], [8, 4], [11, 4], [11, 9]], [[22, 10], [18, 10], [18, 1], [14, 1], [14, 4], [11, 4], [11, 9]]],
    prekazky: [[1, 6, 1.7, 'kosik'], [20, 5, 1.4, 'meloun'], [9, 1, 0.8, 'termoska'], [6, 6, 1, 'jablko'], [15, 11, 1.3, 'chlebicky'], [21, 0, 0.8, 'limonada'], [6, 11, 0.8, 'limonada']],
    ukazka: [['peprenka', 13, 7, 2], ['mixer', 9, 6, 1], ['toustovac', 16, 5, 2], ['zmrzlina', 12, 6, 1], ['horak', 16, 3, 1], ['placacka', 12, 3, 1], ['peprenka', 16, 8, 1], ['popkorn', 13, 8, 1], ['med', 18, 6, 1]],
  },
  { // cesta se kříží: kdo drží křižovatku, trefí hmyz dvakrát
    id: 'narozeniny', sloupcu: 22, radku: 13, cukr: 270, drobku: 20, odolnost: 1.64,
    cesty: [[[-1, 2], [9, 2], [9, 10], [4, 10], [4, 6], [18, 6]]],
    vlny: { // dětská oslava: všechno skáče a šéf přijde i s kapelou
      3: [['blecha', 14, 0.6, 0]], 6: [['blecha', 20, 0.4, 0], ['beruska', 3, 2, 4]], 8: [['housenka', 8, 1.4, 0], ['blecha', 10, 0.5, 6]], 10: [['rohac', 1, 1, 0], ['beruska', 6, 1.4, 4]],
      12: [['housenka', 12, 1, 0], ['moucha', 10, 0.8, 5]], 17: [['blecha', 40, 0.22, 0], ['housenka', 12, 1.1, 4]], 21: [['beruska', 22, 0.6, 0], ['blecha', 30, 0.3, 5]],
    },
    prekazky: [[1, 5, 1.7, 'darek'], [14, 1, 1.1, 'cepicka'], [13, 10, 1.3, 'muffin'], [20, 1, 1.4, 'darek'], [20, 11, 1.1, 'cepicka'], [0, 11, 0.8, 'limonada'], [6, 4, 1, 'muffin']],
    ukazka: [['mixer', 10, 5, 2], ['peprenka', 12, 4, 2], ['toustovac', 12, 8, 2], ['zmrzlina', 14, 8, 1], ['horak', 14, 4, 1], ['placacka', 16, 8, 1], ['peprenka', 16, 4, 1], ['popkorn', 11, 8, 1], ['med', 14, 6, 1]],
  },
  { // dlouhá spirála ke středu, létající hmyz si ji ale zkrátí a letí rovnou k dortu
    id: 'vanoce', sloupcu: 22, radku: 13, cukr: 250, drobku: 20, odolnost: 1.19,
    cesty: [[[-1, 1], [20, 1], [20, 10], [2, 10], [2, 4], [17, 4], [17, 7], [8, 7]]],
    vlny: { // pomalé průvody po perníku a mouchy, které láká světlo svíček
      4: [['snek', 4, 2.6, 0], ['moucha', 4, 1.4, 6]], 8: [['moucha', 12, 0.8, 0], ['snek', 5, 2, 3]], 9: [['beruska', 12, 1.2, 0]], 11: [['moucha', 20, 0.55, 0]],
      13: [['snek', 12, 1.4, 0], ['beruska', 8, 1.2, 5]], 15: [['srsen', 1, 1, 0], ['snek', 10, 1.6, 3]], 19: [['moucha', 24, 0.5, 0], ['beruska', 16, 0.8, 4]], 22: [['moucha', 34, 0.35, 0], ['snek', 14, 1.1, 2]],
    },
    prekazky: [[18.5, 5.5, 1.3, 'venec'], [0.2, 7, 1.5, 'chaloupka'], [10, 2.5, 0.7, 'svicka'], [5, 5.5, 0.7, 'svicka'], [14, 8.5, 0.7, 'svicka'], [18.5, 12, 1.2, 'cukrovi'], [3, 12, 0.8, 'ozdoba'], [11.5, 5.5, 0.9, 'mandarinky'], [21, 12, 0.7, 'ozdoba']],
    ukazka: [['toustovac', 13, 5, 2], ['peprenka', 15, 5, 2], ['mixer', 18, 3, 1], ['zmrzlina', 15, 9, 1], ['horak', 13, 3, 1], ['placacka', 10, 5, 1], ['peprenka', 12, 8, 1], ['popkorn', 18, 8, 1], ['med', 14, 4, 1]],
  },
  { // krátká cesta, zato skoro celá linka volná: rozhoduje, jak věže poskládáš vedle sebe
    id: 'pulnoc', sloupcu: 22, radku: 13, cukr: 380, drobku: 20, odolnost: 0.93,
    cesty: [[[-1, 9], [5, 9], [5, 4], [12, 4], [12, 8], [18, 8]]],
    vlny: { // v noci chodí mlsat ti velcí
      3: [['snek', 2, 3, 0], ['mravenec', 8, 0.8, 2]], 5: [['rohac', 1, 1, 0]], 7: [['beruska', 8, 1.3, 0]], 10: [['rohac', 2, 7, 0], ['blecha', 14, 0.5, 4]],
      12: [['srsen', 2, 5, 0], ['mravenec', 16, 0.5, 3]], 14: [['blecha', 34, 0.26, 0]], 16: [['rohac', 2, 6, 0], ['snek', 10, 1.4, 3]], 20: [['rohac', 2, 8, 0], ['srsen', 2, 10, 5], ['blecha', 20, 0.4, 8]],
    },
    prekazky: [[8.5, 11, 1.3, 'prkenko'], [16, 1, 1.2, 'budik'], [1, 1, 0.8, 'mleko'], [20.5, 11.5, 0.9, 'mleko']],
    ukazka: [['peprenka', 10, 6, 2], ['toustovac', 14, 6, 2], ['mixer', 13, 3, 2], ['zmrzlina', 10, 3, 1], ['horak', 13, 9, 1], ['placacka', 15, 9, 1], ['peprenka', 14, 4, 2], ['popkorn', 14, 3, 1], ['med', 12, 6, 1]],
  },
];
