// Punto de entrada del Worker de Cloudflare (lo indica `main` en wrangler.jsonc).
//  - fetch: Astro responde las páginas y se añaden los encabezados de seguridad.
//  - scheduled: tarea de mantenimiento (cron en wrangler.jsonc: medianoche y mediodía de Bolivia). Corre aunque nadie entre a la web.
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
		console.info('[mantenimiento] tarea programada', new Date(evento.scheduledTime).toISOString());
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
 * El plan gratuito de Supabase pausa el proyecto tras 7 días sin actividad. Una consulta a la base de datos dos veces
 * al día lo mantiene despierto. Trae un solo código de `socios` con la clave secreta, que nunca sale del Worker.
 * Sin clave secreta usa la publicable (la base responde "sin permiso", pero la consulta igual llega).
 * Si la respuesta no es 200, reintenta hasta 3 veces y anota el motivo (el 06/12/2026 Cloudflare devolvió 530 y la
 * consulta no llegó a Supabase, que pausó el proyecto).
 */
async function despertarSupabase(env: EntornoTarea) {
	const url = (env.SUPABASE_URL || SUPABASE_URL).replace(/\/+$/, '');
	const clave = env.SUPABASE_SECRET_KEY || env.SUPABASE_PUBLISHABLE_KEY || SUPABASE_PUBLISHABLE_KEY;
	const tipoClave = env.SUPABASE_SECRET_KEY ? 'secreta' : 'publicable';
	for (let intento = 1; intento <= 3; intento++) {
		try {
			const respuesta = await fetch(`${url}/rest/v1/socios?select=codigo&limit=1`, {
				headers: {
					apikey: clave,
					Accept: 'application/json',
					'User-Agent': 'abtcc-mantenimiento',
					...(clave.startsWith('eyJ') && { Authorization: `Bearer ${clave}` }),
				},
			});
			const cuerpo = (await respuesta.text()).slice(0, 200);
			if (respuesta.ok) {
				console.info('[mantenimiento] Supabase respondió', respuesta.status, `(intento ${intento})`);
				return;
			}
			console.warn('[mantenimiento] Supabase respondió', respuesta.status, {
				intento,
				host: new URL(url).host,
				clave: tipoClave,
				ray: respuesta.headers.get('cf-ray'),
				servidor: respuesta.headers.get('server'),
				cuerpo,
			});
		} catch (error) {
			console.error('[mantenimiento] Supabase no respondió', { intento, error: String(error) });
		}
		if (intento < 3) await new Promise((listo) => setTimeout(listo, 20_000));
	}
}
