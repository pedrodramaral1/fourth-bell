// As músicas da casa em arquivo próprio: guardadas neste aparelho, tocam no lugar do YouTube, sem anúncio. Nada sai daqui.
import { CASA } from './playlist.js';
export const proprias = new Map(); // id da música -> endereço do arquivo
const limpa = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const banco = () => new Promise((ok, nao) => { const r = indexedDB.open('fourth-bell', 1); r.onupgradeneeded = () => r.result.createObjectStore('musicas'); r.onsuccess = () => ok(r.result); r.onerror = () => nao(r.error); });
const usa = (id, f) => { if (proprias.has(id)) URL.revokeObjectURL(proprias.get(id)); proprias.set(id, URL.createObjectURL(f)); };
export const dona = nome => CASA.find(c => ` ${limpa(nome)} `.includes(` ${limpa(c.titulo.split(', ').slice(1).join(' '))} `)); // o nome do arquivo diz qual é
export async function guarda(id, f) { usa(id, f); try { const b = await banco(); await new Promise((ok, nao) => { const t = b.transaction('musicas', 'readwrite'); t.objectStore('musicas').put(f, id); t.oncomplete = ok; t.onerror = t.onabort = () => nao(t.error); }); b.close(); navigator.storage?.persist?.(); return true; } catch { return false; } }
export const prontas = (async () => { try { const b = await banco(), s = b.transaction('musicas').objectStore('musicas'), le = r => new Promise((ok, nao) => { r.onsuccess = () => ok(r.result); r.onerror = () => nao(r.error); }); const [ks, vs] = await Promise.all([le(s.getAllKeys()), le(s.getAll())]); ks.forEach((k, i) => proprias.has(k) || usa(k, vs[i])); b.close(); } catch { /* aba privada pode não ter onde guardar */ } })();
