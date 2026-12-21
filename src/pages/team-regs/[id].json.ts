// One Showdown format's allowed Pokémon (Megas included) as ARdex ids, loaded by the Teambuilder when the format is picked (Grant, 21 DEC 2026).
import { sdPicker, sp } from '../../lib/regs';

export const getStaticPaths = () => sdPicker.flatMap(([, list]) => list).map((r) => ({ params: { id: r.id }, props: { r } }));
export const GET = ({ props }: any) => new Response(JSON.stringify({ id: props.r.id, legal: [...new Set([...props.r.legal, ...props.r.megas].map((n: string) => sp(n)?.id).filter(Boolean))] }));
