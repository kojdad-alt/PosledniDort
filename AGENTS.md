# Pravidla pro úpravy

## Jak je hra poskládaná

- `src/jadro/` jsou pravidla bez DOM a three.js. Běží v Node, krok je vždy 1/60 s, náhoda jen přes `nahoda(seminko)`. Stejné tahy = stejný průběh.
- `src/data/` jsou věže, hmyz a mapy. Nový obsah má být nový záznam, ne nová větev v kódu.
- Co mění pravidla jen pro jednu hru (kuchařka, denní výzva), jde přes `h.upravy` a klíče popsané v `src/jadro/upravy.js`. Ceny a vlastnosti věží proto ber z `cenaVeze`, `cenaDalsi` a `vlastnostiVeze`, složení vlny ze `slozeni`, ne přímo z dat.
- Trvalý postup hráče (`dort.postup`) čte jen `opravPostup`, rozehranou hru (`dort.rozehrana`) `rozbal`. Nové pole do nich přidej tak, aby stará data dál prošla.
- `src/kresleni/` jen čte stav a kreslí. Pravidla dávají vědět přes `h.udalosti` (výstřel, zásah, krádež…), na ně navazují efekty a zvuky v `main.js`.
- Vzhled mapy je záznam v `src/data/prostreni.js` (ubrus, stůl, cesta, světlo). Překážky jsou v `kresleni/prekazky.js`, vzory ubrusů v `kresleni/ubrusy.js` a okolí stolu v `kresleni/prostredi/`, slité do co nejmíň sítí.
- `src/ui/` je HTML nad plátnem ve stylu smaltovaného nádobí: bílý smalt, modrý lem.
- `src/zvuk/vzorky.js` a `src/hudba/` počítají zvuky a písničku do paměti, bez nahrávek. Nová věž, která střílí, potřebuje vlastní vzorek (hlídá test).
- `sw.js` si soubory hry najde sám z `index.html` a z importů, nic se do něj nepřipisuje. Každý odkazovaný soubor musí existovat (hlídá test). Ikony PNG se kreslí z SVG: `node nastroje/ikony.mjs`.
- `POLE` = 2 jednotky na políčko. Cesta hmyzu je křivka, `e.d` je ušlá vzdálenost, `e.zpet` znamená, že utíká s drobkem.

## Pravidla

- Žádné závislosti za běhu kromě `vendor/three.min.js`, žádné stahované obrázky, modely, písma ani nahrávky.
- Všechno vlastní, nic z existujících her. Svět je kuchyň: věže jsou nádobí a spotřebiče, nepřátelé hmyz.
- Texty pro hráče patří do `src/texty/cs.js` i `en.js`. Komentáře a názvy v kódu česky.
- Hra se musí dát hrát myší, klávesnicí i dotykem a vejít se na mobil na šířku (844×390).
- Zvuky a hudba musí být měkké a v pozadí, hráče dřív štvaly: žádné vlny `square` a `sawtooth` nahlas, žádný sykot nad 2 kHz, tóny pod 1 kHz, střelba tiše a s brzdou proti opakování. `node nastroje/zvuky.mjs`: „ostrost“ do 10 %, „bitva“ i „bitva s hudbou“ pod −34 dB(A), nic hlasitější než −22.
- Uložená data mají předponu `dort.` a stará se nesmí rozbít.
- Věž, která není obyčejná střílna, má pravidla ve vlastním souboru (`jadro/past.js`, `posily.js`), souhry dvojic jsou v `jadro/souhry.js` a triky hráče v `jadro/triky.js`.
- Drobky se nikdy neztrácejí ani nemnoží: `dort + ztraceno + nesené = drobku` (hlídá test).
- Do 260 kreslicích volání a 200 tisíc trojúhelníků ve velké vlně.

## Než pošleš PR

1. `npm test` projde, nové pravidlo má test.
2. Změna věží, hmyzu nebo vln: `node nastroje/obtiznost.mjs`. Na lehkou má robot vyhrát skoro vždycky, na střední tak napůl, na těžkou výjimečně. `node nastroje/hodnota.mjs` ukáže, kolik ran každá věž a specialita přidá na 100 cukru; nic nemá čnít ani propadat. `node nastroje/vlny.mjs` ukáže, ve které vlně se drobky ztrácejí.
3. `node nastroje/snimky.mjs snimky` skončí s „konzole bez chyb“ a snímky si prohlédni.
4. Jeden PR = jedna věc, kterou hráč pozná, nebo jedna oprava.
