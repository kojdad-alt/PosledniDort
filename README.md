# Poslední dort

Tower defense na kuchyňském stole. Hmyz leze po ubrusu a krade drobky z posledního dortu, ty stavíš věže z nádobí: pepřenku, toustovač, mixér, zmrzlinu, hořák a plácačku.

**[▶ Hrát](https://kojdad-alt.github.io/PosledniDort/)** v prohlížeči, na počítači i na mobilu, zdarma a bez instalace.

- Zloděj s drobkem utíká stejnou cestou zpátky. Když ho dostaneš, drobek se vrátí na dort.
- Každá věž má tři úrovně a pak výběr ze dvou specialit.
- 25 vln s bossy, potom nekonečná řada. Tři obtížnosti.

| Klávesa | Co dělá |
|---|---|
| 1–6 | vybrat věž |
| mezerník | pustit vlnu, dřívější je za cukr navíc |
| F, P | rychlost, pauza |
| U, X, T | vylepšit, prodat, změnit míření |
| kolečko, tažení | přiblížit, posunout |

## Pro vývojáře

Žádné sestavování, stačí složku pustit přes libovolný webový server. `npm test` spustí testy pravidel, `node nastroje/obtiznost.mjs` nechá hru odehrát robotem a ukáže, jak je těžká. Víc v `AGENTS.md`.

Používá [three.js](https://threejs.org) (licence MIT, viz `vendor/LICENSE-three.txt`).
