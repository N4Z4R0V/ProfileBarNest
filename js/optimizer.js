// Rozkrój 1D. Czysty moduł: bez DOM i pamięci.
// Liczymy w tysięcznych mm (liczby całkowite), żeby 0,1 + 0,2 nie psuło dopasowania.
const U = 1000;
const units = (mm) => Math.round((Number(mm) || 0) * U);
const mm = (u) => u / U;

// Strategia wybiera otwartą sztangę spośród tych, w których element się mieści.
export const strategies = {
  ffd: (fitting) => fitting[0],
  bfd: (fitting) => fitting.reduce((best, b) => (b.free < best.free ? b : best), fitting[0]),
};

/**
 * stockLength, kerf, trim w mm; parts: [{id, length, qty, left, right, label}];
 * offcuts: [{length, qty}]. Odcięcie czołowe dotyczy tylko nowych sztang.
 */
export function optimize({ stockLength, kerf = 0, trim = 0, parts = [], offcuts = [], strategy = 'ffd' }) {
  const k = Math.max(0, units(kerf));
  // jeden rzaz zabiera też pierwsze cięcie na początku sztangi lub końcówki
  const newCapacity = units(stockLength) - 2 * Math.max(0, units(trim)) - k;
  const choose = strategies[strategy] ?? strategies.ffd;

  const pieces = [];
  for (const p of parts) {
    const length = units(p.length);
    const qty = Math.min(Math.floor(Number(p.qty) || 0), 2000);
    if (length <= 0) continue;
    for (let i = 0; i < qty; i++) pieces.push({ ...p, key: `${p.id}#${i}`, size: length });
  }
  pieces.sort((a, b) => b.size - a.size);

  const spare = [];
  for (const o of offcuts) {
    const length = units(o.length);
    for (let i = 0; i < Math.min(Math.floor(Number(o.qty) || 0), 500); i++) if (length > 0) spare.push(length);
  }
  spare.sort((a, b) => a - b);

  const bars = [];
  const unplaced = [];
  const need = (bar, piece) => piece.size + (bar.pieces.length ? k : 0);

  for (const piece of pieces) {
    const fitting = bars.filter((b) => b.free >= need(b, piece));
    let bar = fitting.length ? choose(fitting) : null;
    if (!bar) {
      // najpierw najmniejsza pasująca końcówka z magazynu
      const i = spare.findIndex((length) => length - k >= piece.size);
      if (i >= 0) {
        const [length] = spare.splice(i, 1);
        bar = { length, offcut: true, free: length - k, pieces: [] };
      } else if (newCapacity >= piece.size) {
        bar = { length: units(stockLength), offcut: false, free: newCapacity, pieces: [] };
      } else {
        unplaced.push(piece);
        continue;
      }
      bars.push(bar);
    }
    bar.free -= need(bar, piece);
    bar.pieces.push(piece);
  }

  let used = 0;
  let total = 0;
  let remnants = 0;
  const result = bars.map((bar) => {
    // odcięcie resztki też zabiera jeden rzaz
    const remnant = Math.max(0, bar.free - k);
    total += bar.length;
    remnants += remnant;
    for (const p of bar.pieces) used += p.size;
    return { length: mm(bar.length), offcut: bar.offcut, remnant: mm(remnant), pieces: bar.pieces };
  });

  return {
    bars: result,
    unplaced,
    stats: {
      newBars: result.filter((b) => !b.offcut).length,
      offcutBars: result.filter((b) => b.offcut).length,
      total: mm(total),
      used: mm(used),
      remnants: mm(remnants),
      efficiency: total ? (used / total) * 100 : 0,
    },
  };
}
