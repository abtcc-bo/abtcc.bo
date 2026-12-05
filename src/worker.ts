// Punto de entrada del Worker de Cloudflare (lo indica `main` en wrangler.jsonc).
//  - fetch: Astro responde las páginas y se añaden los encabezados de seguridad.
//  - scheduled: tarea diaria (cron en wrangler.jsonc, medianoche de Bolivia). Corre aunque nadie entre a la web.
import { handle } from '@astrojs/cloudflare/handler';
import { ENCABEZADOS_SEGURIDAD } from './lib/seguridad';

type Parametros = Parameters<typeof handle>;

export default {
	async fetch(request: Parametros[0], env: Parametros[1], contexto: Parametros[2]) {
		const original = await handle(request, env, contexto);
		const respuesta = new Response(original.body, original);
		for (const [nombre, valor] of Object.entries(ENCABEZADOS_SEGURIDAD)) {
			if (!respuesta.headers.has(nombre)) respuesta.headers.set(nombre, valor);
		}
		return respuesta;
	},

	async scheduled(evento: { scheduledTime: number }, env: EntornoTarea) {
		console.info('[mantenimiento] tarea diaria', new Date(evento.scheduledTime).toISOString());
		await despertarSupabase(env);
	},
};

/** Variables del Worker que usa la tarea diaria (las mismas de astro.config.mjs y los Secretos de Cloudflare). */
interface EntornoTarea {
	SUPABASE_URL?: string;
	SUPABASE_PUBLISHABLE_KEY?: string;
	SUPABASE_SECRET_KEY?: string;
}

// Valores públicos por defecto, iguales a los de astro.config.mjs (la tarea diaria no pasa por Astro).
const SUPABASE_URL = 'https://wovpcapdjvxiarbdwmyf.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_T-OOxRo-wUVPRaGo-eSrcA_Rq1rU_Fg';

/**
 * El plan gratuito de Supabase pausa el proyecto tras 7 días sin actividad. Una consulta diaria a la base de datos lo
 * mantiene despierto. Solo cuenta las filas de `socios` (no trae datos) con la clave secreta, que nunca sale del Worker.
 * Sin clave secreta usa la publicable: la base de datos responde "sin permiso", pero la consulta igual cuenta como actividad.
 */
async function despertarSupabase(env: EntornoTarea) {
	const url = env.SUPABASE_URL || SUPABASE_URL;
	const clave = env.SUPABASE_SECRET_KEY || env.SUPABASE_PUBLISHABLE_KEY || SUPABASE_PUBLISHABLE_KEY;
	try {
		const respuesta = await fetch(`${url}/rest/v1/socios?select=codigo`, {
			method: 'HEAD',
			headers: {
				apikey: clave,
				Prefer: 'count=exact',
				...(clave.startsWith('eyJ') && { Authorization: `Bearer ${clave}` }),
			},
		});
		console.info('[mantenimiento] Supabase respondió', respuesta.status);
	} catch (error) {
		console.error('[mantenimiento] Supabase no respondió', error);
	}
}
