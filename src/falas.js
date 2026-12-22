// Nomes de quem está na casa e um baralho que não repete carta antes de acabar.
import { rnd } from './texturas.js';
const baralhos = new Map();
export function carta(l) { const k = l.join('|'); let b = baralhos.get(k); if (!b?.length) baralhos.set(k, b = [...l].sort(() => rnd() - .5)); return b.pop(); }
