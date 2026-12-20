import type { APIRoute } from 'astro';
import { spriteSvg } from '../lib/icons';

export const GET: APIRoute = () =>
  new Response(spriteSvg(), { headers: { 'Content-Type': 'image/svg+xml; charset=utf-8' } });
