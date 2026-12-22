# Poslední dort

Tower defense na kuchyňském stole. Hmyz leze po ubrusu a krade drobky z posledního dortu, ty stavíš věže z nádobí: pepřenku, toustovač, mixér, zmrzlinu, hořák, plácačku, popkornovač, ledničku a sklenici medu přímo na cestu.

**[▶ Hrát](https://kojdad-alt.github.io/PosledniDort/)** v prohlížeči, na počítači i na mobilu, zdarma a bez instalace.

- Zloděj s drobkem utíká stejnou cestou zpátky. Když ho dostaneš, drobek se vrátí na dort.
- Každá věž má tři úrovně a pak výběr ze dvou specialit.
- Tři kuchyňské triky, které použiješ sám: váleček po cestě, rozlité mléko a plácnutí vařečkou.
- Souhry k objevování: med s ohněm zkaramelizuje, zmrzlý hmyz se pod toustem roztříští… Kdo s kým hraje, napoví panel věže.
- 25 vln se čtyřmi šéfy, potom nekonečná řada. Tři obtížnosti, na každé mapě se sbírají hvězdy.
- Další mapa se odemkne výhrou nebo po 15 přežitých vlnách na té předchozí.
- Termit kouše věže, pavouk je zamotává, hovnivál kryje ostatní koulí. Kdo je kdo a jak na něj, ukáže atlas hmyzu.
- Denní výzva: každý den jiný stůl, čtyři druhy nádobí a dvě zvláštní okolnosti, pro všechny stejné.
- Hvězdy z dohraných her utratíš v kuchařce za trvalé recepty. K tomu úspěchy a hra, která se sama ukládá.
- Po prvním spuštění jde hrát i bez internetu a dá se nainstalovat jako aplikace.

| Mapa | V čem je jiná |
|---|---|
| Snídaně | jedna cesta a spousta místa |
| Piknik | dva vchody naproti sobě |
| Narozeniny | cesta se kříží, z křižovatky trefíš hmyz dvakrát |
| Vánoce | dlouhá spirála, létající hmyz ji ale vynechá |
| Půlnoc | krátká cesta a nejvíc místa na stavění |

| Klávesa | Co dělá |
|---|---|
| 1–9 | vybrat věž |
| Q, W, E | triky: váleček, rozlité mléko, vařečka |
| mezerník | pustit vlnu, dřívější je za cukr navíc |
| F, P | rychlost, pauza |
| U, X, T | vylepšit, prodat, změnit míření |
| C | strhnout pavučinu (nebo klepnout na věž) |
| A | atlas hmyzu |
| kolečko, tažení | přiblížit, posunout |
| M | ztlumit zvuk |

## Pro vývojáře

Žádné sestavování, stačí složku pustit přes libovolný webový server. `npm test` spustí testy pravidel, `node nastroje/obtiznost.mjs` nechá hru odehrát robotem a ukáže, jak je těžká (`--kucharka` se všemi recepty), `node nastroje/vyzvy.mjs` totéž pro denní výzvy. Víc v `AGENTS.md`.

Používá [three.js](https://threejs.org) (licence MIT, viz `vendor/LICENSE-three.txt`).
