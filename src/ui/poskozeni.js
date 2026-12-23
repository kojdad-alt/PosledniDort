// Čísla poškození (dají se zapnout v nastavení). Jen porovnává životy hmyzu mezi snímky, do pravidel nesahá.
export function vytvorPoskozeni(cisla, vzduch) {
  const zname = new Map(); let snimek = 0;
  const ukaz = (s) => { const n = Math.round(s.nasbirano); s.nasbirano = 0; s.cekal = 0; if (n > 0) cisla.pridej(String(n), s.e.x, s.e.T.let ? vzduch + 0.7 : 1.3, s.e.z, '#ffd28a', 'skoda'); };
  return {
    krok(h, dt) {
      snimek++;
      for (const e of h.hmyz) {
        const ted = e.hp + e.stit; let s = zname.get(e.id); if (!s) zname.set(e.id, (s = { e, bylo: ted, nasbirano: 0, cekal: 0, videt: 0 }));
        if (ted < s.bylo) s.nasbirano += s.bylo - ted; s.bylo = ted; s.cekal += dt; s.videt = snimek; if (s.nasbirano >= 1 && s.cekal > 0.35) ukaz(s);
      }
      for (const [id, s] of zname) if (s.videt !== snimek) { if (s.e.hp <= 0) { s.nasbirano += s.bylo; ukaz(s); } zname.delete(id); }
    },
    smaz() { zname.clear(); },
  };
}
