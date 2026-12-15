// Pokédex colors for the Teambuilder's color filter (Grant, 15 DEC 2026): species id -> color (normal colors only on ARdex)
import colors from '../data/colors.json';
export const GET = () => new Response(JSON.stringify(Object.fromEntries(Object.entries(colors as Record<string, { c: string }>).map(([k, v]) => [k, v.c]))), { headers: { 'Content-Type': 'application/json' } });
