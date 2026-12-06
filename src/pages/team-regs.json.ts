// VGC regulations for the Teambuilder's Format picker (Grant, 06 DEC 2026): each regulation's legal Pokémon (Megas included) as ARdex ids.
import { vgcRegs, sp } from '../lib/regs';

export const GET = () => new Response(JSON.stringify(vgcRegs.map((r) => ({ id: r.id, legal: [...new Set([...r.legal, ...r.megas].map((n) => sp(n)?.id).filter(Boolean))] }))));
