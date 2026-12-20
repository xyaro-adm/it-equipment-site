import type { APIRoute, GetStaticPaths } from 'astro';
import { artKinds, artSvg } from '../../lib/art';

export const getStaticPaths: GetStaticPaths = () => artKinds.map((kind) => ({ params: { kind } }));

export const GET: APIRoute = ({ params }) =>
  new Response(artSvg(String(params.kind)), { headers: { 'Content-Type': 'image/svg+xml; charset=utf-8' } });
