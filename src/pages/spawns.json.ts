// Data for /spawns/ (see lib/spawns.ts)
import { mons, places, rows } from '../lib/spawns';
export const GET = () => new Response(JSON.stringify({ mons: mons.map((m) => [m.id, m.num, m.name, m.url, m.art, m.types]), places: places.map((p) => [p.id, p.name, p.kind]), rows }));
