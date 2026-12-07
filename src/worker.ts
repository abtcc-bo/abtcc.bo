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

/** Secreto del Worker que usa la tarea (el mismo Secreto de Cloudflare que usa el área de socios). */
interface EntornoTarea {
	SUPABASE_SECRET_KEY?: string;
}

// Dirección y clave publicable fijas, iguales a las de astro.config.mjs, que son las que usa la web (Astro las deja
// escritas al construir). No se leen de las variables del Worker: el 06/12/2026 había ahí una SUPABASE_URL vieja, de
// otro proyecto que ya no existe, y la tarea recibía "error code: 1016" (530) sin llegar a Supabase.
const SUPABASE_URL = 'https://wovpcapdjvxiarbdwmyf.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_T-OOxRo-wUVPRaGo-eSrcA_Rq1rU_Fg';

/**
 * El plan gratuito de Supabase pausa el proyecto tras 7 días sin actividad. Dos veces al día la tarea llama a la
 * función `latido()` de la base (supabase/migrations/20261207043000_latido.sql) con la clave secreta, que nunca sale
 * del Worker: pasa por la base de datos sin leer ningún dato. Sin clave secreta usa la publicable, que no tiene
 * permiso (la base responde 401, pero la consulta igual llega). Si la respuesta no es 200, reintenta hasta 3 veces y
 * anota el motivo.
 */
async function despertarSupabase(env: EntornoTarea) {
	const url = SUPABASE_URL;
	const clave = env.SUPABASE_SECRET_KEY || SUPABASE_PUBLISHABLE_KEY;
	const tipoClave = env.SUPABASE_SECRET_KEY ? 'secreta' : 'publicable';
	for (let intento = 1; intento <= 3; intento++) {
		try {
			const respuesta = await fetch(`${url}/rest/v1/rpc/latido`, {
				method: 'POST',
				headers: {
					apikey: clave,
					'Content-Type': 'application/json',
					'User-Agent': 'abtcc-mantenimiento',
					...(clave.startsWith('eyJ') && { Authorization: `Bearer ${clave}` }),
				},
				body: '{}',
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
