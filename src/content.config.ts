// Esquemas del contenido: qué campos lleva cada cosa y cuáles son obligatorios.
// Si un archivo no cumple, `npm run build` falla y dice qué campo corregir.
import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { SECCIONES } from './i18n/rutas';
import { NOMBRES_ICONOS } from './datos/iconos';
import { DIBUJOS_FORMATO } from './datos/dibujos';

const sinExtension = ({ entry }: { entry: string }) => entry.replace(/\.(md|ya?ml)$/, '');

const FECHA_HORA = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(Z|[+-]\d{2}:\d{2})$/;
const AVISO_FECHA_HORA = 'Fecha y hora con zona horaria y entre comillas, p. ej. "2026-11-14T09:00-04:00".';
const fechaHora = z
	.string({ error: AVISO_FECHA_HORA })
	.regex(FECHA_HORA, AVISO_FECHA_HORA)
	.transform((texto) => new Date(texto));

const pregunta = z.object({ pregunta: z.string(), respuesta: z.string() });

/**
 * Eventos: una carpeta por evento, `src/content/eventos/AAAA-MM-DD-slug/`, con:
 *  - `evento.yaml`: datos comunes a todos los idiomas (colección `eventos`)
 *  - `es.md` (obligatorio), `en.md`, `pt.md`: textos de cada idioma (colección `eventosTextos`)
 *  - el afiche, si lo hay, en la misma carpeta
 */
const eventos = defineCollection({
	loader: glob({ pattern: '*/evento.yaml', base: './src/content/eventos', generateId: ({ entry }) => entry.split('/')[0] }),
	schema: ({ image }) =>
		z
			.object({
				tipo: z.enum(['taller', 'curso', 'diplomado', 'jornada', 'congreso', 'seminario', 'simposio', 'webinar', 'supervision', 'asamblea']),
				inicio: fechaHora,
				fin: fechaHora.optional(),
				/** Para cursos en varias sesiones. */
				sesiones: z.array(z.object({ inicio: fechaHora, fin: fechaHora.optional() })).default([]),
				/** Obligatoria, salvo en un anuncio previo (`por_confirmar`). */
				modalidad: z.enum(['presencial', 'online', 'hibrido']).optional(),
				lugar: z
					.object({
						/** Puede faltar si la sede aún no está definida (se muestra solo la ciudad). */
						nombre: z.string().optional(),
						direccion: z.string().optional(),
						ciudad: z.string(),
						mapa: z.url().optional(),
					})
					.optional(),
				/** Zoom, Meet... El enlace de acceso NO se publica: se envía a los inscritos. */
				plataforma: z.string().optional(),
				estado: z.enum(['programado', 'agotado', 'pospuesto', 'cancelado']).default('programado'),
				facilitadores: z.array(reference('personas')).default([]),
				gratuito: z.boolean().default(false),
				/**
				 * Precios. `desde` / `hasta`: vigencia de un precio (preventa); el vencido deja de mostrarse solo.
				 * `internacional`: tarifa para quienes pagan desde fuera de Bolivia (normalmente en `usd`).
				 */
				costos: z
					.array(
						z.object({
							categoria: z.enum(['general', 'socio', 'no_socio', 'estudiante', 'internacional']),
							bob: z.number().nonnegative().optional(),
							usd: z.number().nonnegative().optional(),
							desde: fechaHora.optional(),
							hasta: fechaHora.optional(),
						}),
					)
					.default([]),
				inscripcion: z.object({ url: z.url(), limite: fechaHora.optional() }).optional(),
				cupos: z.number().int().positive().optional(),
				certificacion: z.object({ horas: z.number().positive().optional(), aval: z.string().optional() }).optional(),
				imagen: image().optional(),
				/**
				 * Foto de fondo de la cabecera de la página del evento (p. ej. un paisaje de la ciudad sede), detrás del
				 * título y del afiche, sin velo de color (solo una sombra suave para que el texto se lea). WebP de unos 2000 px de
				 * ancho, apaisada, sin personas reconocibles y con permiso de uso.
				 */
				foto_cabecera: image().optional(),
				/**
				 * Crédito de `foto_cabecera` cuando es de otra persona (p. ej. de Wikimedia Commons con licencia CC BY):
				 * sale pequeño en la esquina de la cabecera, con enlace a la página de la foto, donde está la licencia.
				 */
				credito_foto: z.object({ autor: z.string(), licencia: z.string(), url: z.url() }).optional(),
				solo_socios: z.boolean().default(false),
				/**
				 * Anuncio previo: solo se conoce el mes. Se muestra "marzo de 2027 (fecha exacta por confirmar)", sin horario,
				 * sin botones de calendario ni datos para Google; costos, modalidad y sede pueden faltar.
				 * Poner `inicio` el día 1 y `fin` el último día del mes; quitar este campo cuando se confirme la fecha.
				 */
				por_confirmar: z.boolean().default(false),
				/** Evento principal del año: aparece en la portada con cuenta regresiva. */
				destacado: z.boolean().default(false),
				/** Decoración de temporada para la página del evento y su anuncio en la portada. */
				tema: z.enum(['navidad', 'tajibo']).optional(),
				/**
				 * true = evento en preparación: no se publica (ni su página, ni en listas, calendario o Google). Solo se ve
				 * al trabajar en la web (`npm run dev`). Para publicarlo, quitar esta línea.
				 */
				borrador: z.boolean().default(false),
				/** WhatsApp para consultas, con código de país y sin espacios ni "+": "59170623387". */
				whatsapp: z.string().regex(/^\d{8,15}$/, 'WhatsApp con código de país, solo números: "59170623387".').optional(),
				/**
				 * Pago directo, sin plataforma de inscripción: la persona paga con el QR del banco (desde Bolivia) o por
				 * PayPal (desde otros países) y manda el comprobante al `whatsapp` del evento, que pasa a ser el botón
				 * "Inscribirme por WhatsApp". `qr`: imagen del QR en la carpeta del evento (PNG, para que no pierda nitidez).
				 */
				pago: z.object({ qr: image().optional(), paypal: z.url().optional() }).optional(),
				/** true mientras la inscripción está abierta pero aún no se publican los costos (se muestra "Por confirmar"). */
				costos_por_confirmar: z.boolean().default(false),
				/**
				 * Fotos del evento, en la subcarpeta `galeria/` (WebP de hasta 1600 px). `descripcion` describe la foto para
				 * quien no la ve (lectores de pantalla y Google). Solo personas que aceptaron aparecer; nunca terceros reconocibles.
				 */
				galeria: z.array(z.object({ imagen: image(), descripcion: z.string() })).default([]),
			})
			.refine((e) => e.modalidad || e.por_confirmar, { error: 'Indica la "modalidad" (presencial, online o hibrido).', path: ['modalidad'] })
			.refine((e) => !e.modalidad || e.modalidad === 'online' || e.lugar, { error: 'Un evento presencial o híbrido necesita "lugar".', path: ['lugar'] })
			.refine((e) => !e.fin || e.fin > e.inicio, { error: '"fin" debe ser posterior a "inicio".', path: ['fin'] })
			.refine((e) => e.gratuito || e.costos.length > 0 || e.costos_por_confirmar || e.solo_socios || e.por_confirmar || (e.fin ?? e.inicio) < new Date(), {
				error: 'Indica los "costos" o marca "gratuito: true" (no hace falta en eventos ya realizados).',
				path: ['costos'],
			}),
});

const HORA = /^\d{2}:\d{2}$/;
const AVISO_HORA = 'Hora de Bolivia en formato 24 h, entre comillas: "18:30".';

/**
 * Programa de un evento, por día. Las horas son de Bolivia. `tipo`: taller, conferencia, bienvenida, cierre o pausa
 * (descanso, almuerzo). `pais`: código de dos letras (bo, mx, co, de...). `persona`: archivo de src/content/personas/
 * si quien expone tiene ficha (se muestra su foto).
 */
const programa = z
	.array(
		z.object({
			fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Fecha del día: "2026-12-05".'),
			titulo: z.string(),
			/** Momento del día ("Noche", "Día completo"), una descripción corta y una nota ("Incluido en la inscripción"). */
			momento: z.string().optional(),
			descripcion: z.string().optional(),
			nota: z.string().optional(),
			actividades: z.array(
				z.object({
					inicio: z.string().regex(HORA, AVISO_HORA),
					fin: z.string().regex(HORA, AVISO_HORA),
					tipo: z.enum(['taller', 'conferencia', 'bienvenida', 'cierre', 'pausa']).default('conferencia'),
					titulo: z.string().optional(),
					ponente: z.string().optional(),
					pais: z.string().regex(/^[a-z]{2}$/, 'País con su código de dos letras en minúsculas: "bo".').optional(),
					persona: reference('personas').optional(),
				}),
			),
		}),
	)
	.default([]);

const eventosTextos = defineCollection({
	loader: glob({ pattern: '*/{es,en,pt}.md', base: './src/content/eventos', generateId: sinExtension }),
	schema: ({ image }) => z.object({
		titulo: z.string().max(100),
		resumen: z.string().max(200, 'El resumen debe tener como máximo 200 caracteres.'),
		/** Tema central o lema del evento (una frase). */
		lema: z.string().optional(),
		dirigido_a: z.string().optional(),
		/** Página con programa: título de la presentación (con su parte en cursiva) y temas que se tratan. */
		presentacion: z.object({ antetitulo: z.string(), titulo: z.string(), cursiva: z.string() }).optional(),
		temas: z.array(z.string()).default([]),
		/** Leyendas de las cifras: debajo de "2 días" y de "1 + 8". */
		cifras: z.object({ dias: z.string(), actividades: z.string() }).optional(),
		/** Título del bloque que presenta cada día ("Dos días, dos formatos"). */
		titulo_formatos: z.string().optional(),
		/** Qué incluye la inscripción: una frase y la lista que va en cada entrada. */
		incluye: z.object({ texto: z.string(), lista: z.array(z.string()) }).optional(),
		/** Título de la banda final (con su parte en cursiva). */
		cierre: z.object({ titulo: z.string(), cursiva: z.string() }).optional(),
		/**
		 * Anuncio emergente: ventana grande que aparece sobre cualquier página del sitio (menos la del propio evento)
		 * con una X para cerrarla, y lleva a la inscripción. La dibuja AnuncioEmergente.astro (en Base.astro); solo
		 * sale el del próximo evento que lo tenga. Título en tres partes: `realce` (dorado), `texto` y `cursiva`
		 * ("XI" + "SIALAPCCO" + "Bolivia"). `sello`: hasta 3 líneas del sello girado ("YA ESTÁ" / "PREVENTA" /
		 * "abierta", la última en cursiva). `foto`: si falta, usa `foto_cabecera`. `logo_aliado`: logo BLANCO de
		 * quien organiza junto con la ABTCC. `hasta`: desde esa fecha deja de salir. `etapas`: sello y nota que
		 * reemplazan a `sello` y `nota` hasta cada fecha (p. ej. "pago súper anticipado" hasta el 6 de enero,
		 * luego "preventa" hasta el 22 de febrero); pasada la última, vuelven `sello` y `nota`. Cambia sola, también
		 * en páginas guardadas en caché.
		 */
		anuncio: z
			.object({
				antetitulo: z.string(),
				titulo: z.object({ realce: z.string().optional(), texto: z.string(), cursiva: z.string().optional() }),
				sello: z.array(z.string()).max(3).default([]),
				etapas: z.array(z.object({ hasta: fechaHora, sello: z.array(z.string()).max(3), nota: z.string().optional() })).default([]),
				boton: z.string(),
				nota: z.string().optional(),
				foto: image().optional(),
				logo_aliado: image().optional(),
				nombre_aliado: z.string().optional(),
				hasta: fechaHora.optional(),
			})
			.optional(),
		/**
		 * Sello en la cabecera del evento, arriba del antetítulo: "Un simposio de" + logo BLANCO de quien lo promueve
		 * (p. ej. ALAPCCO), con enlace a su web. El logo de la ABTCC no va: ya está en el encabezado del sitio.
		 */
		sello_cabecera: z.object({ rotulo: z.string(), logo: image(), nombre: z.string(), url: z.url() }).optional(),
		/**
		 * Página de un seminario o congreso que todavía no tiene programa hora a hora (XI SIALAPCCO): qué es y sus
		 * formatos, historia de las ediciones, sede y viaje, tarifas y banda final. La dibuja EventoSeminario.astro.
		 */
		seminario: z
			.object({
				/** Franja de datos clave debajo de la cabecera (fecha, sede, certificado...), cada uno con su ícono. */
				datos_clave: z.array(z.object({ icono: z.enum(NOMBRES_ICONOS), titulo: z.string(), texto: z.string() })).default([]),
				/** Rótulo de la cuenta regresiva que encabeza la franja de datos clave ("Faltan"); sin él, no hay cuenta. */
				cuenta_regresiva: z.string().optional(),
				/** Título de la franja de fotos de encuentros anteriores de la ABTCC; sin él, no se muestra. */
				fotos_encuentros: z.string().optional(),
				/** `sellos` (opcional): logos de ALAPCCO y de la ABTCC debajo del texto, con su rótulo cada uno. */
				presentacion: z.object({
					antetitulo: z.string(),
					titulo: z.string(),
					sellos: z.object({ promueve: z.string(), organiza: z.string() }).optional(),
				}),
				formatos: z.object({
					nota: z.string().optional(),
					/** `cifra` sube desde 0 al aparecer en pantalla; `icono` o `dibujo` (grande, sobre tarjeta de color) van arriba. */
					lista: z.array(z.object({ cifra: z.string().optional(), icono: z.enum(NOMBRES_ICONOS).optional(), dibujo: z.enum(DIBUJOS_FORMATO).optional(), titulo: z.string(), texto: z.string() })),
				}),
				/**
				 * Ponentes confirmados (PonentesSimposio.astro), entre los formatos y la historia: `fondo` (paisaje apaisado de la
				 * ciudad, sin personas reconocibles), `enlace` (texto del enlace de la cabecera, con las caras; sin él, no sale),
				 * `cierre` (fecha y sede al pie) y la `lista`: `foto` vertical 4:5 de 640 × 800 y `pais` con su código de dos
				 * letras (su bandera se dibuja en el componente).
				 */
				ponentes: z
					.object({
						antetitulo: z.string(),
						titulo: z.string(),
						enlace: z.string().optional(),
						cierre: z.string().optional(),
						fondo: image(),
						lista: z
							.array(
								z.object({
									nombre: z.string(),
									pais: z.string().regex(/^[a-z]{2}$/, 'País con su código de dos letras en minúsculas: "bo".'),
									foto: image(),
								}),
							)
							.min(1),
					})
					.optional(),
				historia: z
					.object({
						antetitulo: z.string(),
						titulo: z.string(),
						texto: z.string(),
						/**
						 * `lon` / `lat`: coordenadas de la ciudad (con signo) para el mapa del recorrido. Sin ellas (ediciones en
						 * línea), la edición sale en la lista pero no en el mapa.
						 */
						ediciones: z.array(z.object({ edicion: z.string(), anio: z.number(), lugar: z.string(), lon: z.number().optional(), lat: z.number().optional() })),
					})
					.optional(),
				viaje: z
					.object({
						antetitulo: z.string(),
						titulo: z.string(),
						texto: z.string(),
						/** `enlace`: opcional, p. ej. "Ver en el mapa" en el punto de la sede. */
						puntos: z.array(
							z.object({ icono: z.enum(NOMBRES_ICONOS).optional(), titulo: z.string(), texto: z.string(), enlace: z.object({ texto: z.string(), url: z.url() }).optional() }),
						),
						/**
						 * Fotos pequeñas y redondas de la ciudad junto al texto de la sección (WebP cuadrado de ~600 px, sin
						 * personas reconocibles). `credito` si la foto es de otra persona: sale al pie de la sección.
						 */
						fotos: z
							.array(z.object({ imagen: image(), alt: z.string(), credito: z.object({ autor: z.string(), licencia: z.string(), url: z.url() }).optional() }))
							.default([]),
						/** Rótulo de los créditos de las fotos ("Fotos"). */
						creditos: z.string().optional(),
					})
					.optional(),
				inscripcion: z
					.object({
						antetitulo: z.string(),
						titulo: z.string(),
						texto: z.string(),
						tarifas: z.array(z.object({ nombre: z.string(), monto: z.string(), nota: z.string().optional(), destacada: z.boolean().default(false) })).default([]),
						/**
						 * Tabla de precios por etapas en lugar de `tarifas` (TablaPrecios.astro). `etapas`: de la más barata a
						 * la regular, cada una con `nombre`, `corto` (para las pastillas), `fechas` (texto visible) y `hasta`
						 * (la última no lleva). La etapa en curso se enciende, las que pasaron se apagan (oscuras y tachadas)
						 * y las que vienen quedan en espera; se calcula al armar la página y otra vez en el navegador, así que
						 * cambia sola en la fecha. `rotulos`: textos de la tabla (`quedan` lleva {n}). Un recuadro por grupo
						 * ("Desde Bolivia" en Bs, "Desde otros países" en USD, con cómo se paga en `medio`); en cada fila,
						 * `montos` en el mismo orden que `etapas` ("Bs 220"); el ahorro frente al último se calcula solo.
						 */
						precios: z
							.object({
								etapas: z
									.array(z.object({ nombre: z.string(), corto: z.string(), fechas: z.string(), hasta: fechaHora.optional() }))
									.min(2),
								rotulos: z.object({
									etapa: z.string(),
									ahora: z.string(),
									termino: z.string(),
									luego: z.string(),
									ahorras: z.string(),
									quedan: z.string(),
									queda_uno: z.string(),
									ultimo_dia: z.string(),
								}),
								grupos: z.array(
									z.object({
										titulo: z.string(),
										medio: z.string(),
										filas: z.array(z.object({ nombre: z.string(), nota: z.string().optional(), montos: z.array(z.string()).min(2) })),
									}),
								),
							})
							.refine((p) => p.grupos.every((g) => g.filas.every((f) => f.montos.length === p.etapas.length)), {
								message: 'Cada fila de `precios` necesita un monto por etapa (`montos` del mismo largo que `etapas`).',
							})
							.optional(),
						incluye_titulo: z.string(),
						incluye: z.array(z.string()),
						/** Sin pago directo: recuadro para pedir novedades (su botón lleva al WhatsApp o a Contacto). */
						aviso: z.object({ titulo: z.string(), texto: z.string(), boton: z.string() }).optional(),
						/**
						 * Con `pago` en evento.yaml: "Cómo inscribirte" en tres pasos numerados: 1) `tarifa` (con las tarjetas
						 * de tarifas), 2) `pago` (con los recuadros del `qr` y de `paypal`) y 3) `comprobante` (con el botón
						 * "Inscribirme por WhatsApp"). `nota`: aclaración al pie (p. ej. a nombre de quién están las cuentas).
						 */
						pasos: z
							.object({
								tarifa: z.object({ titulo: z.string(), texto: z.string() }),
								pago: z.object({ titulo: z.string(), texto: z.string() }),
								comprobante: z.object({ titulo: z.string(), texto: z.string() }),
								qr: z.object({ titulo: z.string(), texto: z.string(), alt: z.string(), descargar: z.string() }),
								paypal: z.object({ titulo: z.string(), texto: z.string(), boton: z.string() }),
								nota: z.string().optional(),
							})
							.optional(),
					})
					.optional(),
				organizan: z.object({ antetitulo: z.string(), texto: z.string() }).optional(),
				final: z.object({ titulo: z.string(), texto: z.string(), boton: z.string() }).optional(),
			})
			.optional(),
		programa,
		preguntas: z.array(pregunta).default([]),
	}),
});

/** Blog: `src/content/blog/{es,en,pt}/slug.md`. Las traducciones comparten `clave`. */
const blog = defineCollection({
	loader: glob({ pattern: '{es,en,pt}/*.md', base: './src/content/blog', generateId: sinExtension }),
	schema: ({ image }) =>
		z.object({
			titulo: z.string().max(100),
			clave: z.string(),
			autor: reference('personas'),
			publicado: z.coerce.date(),
			actualizado: z.coerce.date().optional(),
			resumen: z.string().max(200, 'El resumen debe tener como máximo 200 caracteres.'),
			/** Nombres que se muestran: `blog.categorias` en src/i18n/{es,en,pt}.json. */
			categoria: z.enum(['divulgacion', 'clinica', 'investigacion', 'formacion', 'institucional']),
			etiquetas: z.array(z.string()).default([]),
			portada: image().optional(),
			referencias: z.array(z.string()).default([]),
			borrador: z.boolean().default(false),
		}),
});

/**
 * Hoja de vida resumida, con el mismo formato para todas las personas:
 *  - bio: un párrafo en tercera persona, de 3 oraciones (60–90 palabras), en este orden:
 *    1) profesión y enfoque, 2) experiencia y temas clínicos, 3) cargos actuales y aportes.
 *  - formacion: títulos principales, del más alto al más antiguo, "Título — Institución (país)". Máximo 4.
 *  - areas: 3 a 5 áreas de trabajo, cortas.
 * Nunca datos privados (documento de identidad, dirección, teléfono, fecha de nacimiento).
 */
const textoPersona = z.object({
	cargo: z.string(),
	bio: z.string(),
	formacion: z.array(z.string()).max(4, 'Como máximo 4 títulos en "formacion".').default([]),
	areas: z.array(z.string()).max(5, 'Como máximo 5 "areas".').default([]),
});

/** Personas: comisión directiva, facilitadores y autores. `src/content/personas/nombre-apellido.yaml`. */
const personas = defineCollection({
	loader: glob({ pattern: '*.yaml', base: './src/content/personas', generateId: sinExtension }),
	schema: ({ image }) =>
		z.object({
			nombre: z.string(),
			foto: image().optional(),
			titulo_profesional: z.string().optional(),
			enlaces: z
				.object({
					orcid: z.url().optional(),
					linkedin: z.url().optional(),
					instagram: z.url().optional(),
					web: z.url().optional(),
				})
				.default({}),
			/** true = aparece en la página de la comisión directiva. */
			comision: z.boolean().default(false),
			/** Orden de aparición (menor primero). */
			orden: z.number().default(100),
			textos: z.object({ es: textoPersona, en: textoPersona.optional(), pt: textoPersona.optional() }),
		}),
});

/**
 * Páginas amigas y aliados: `src/content/aliados/nombre.yaml`, con su logo (o foto) en `aliados/logos/`.
 * `tipo`: institucion (instituciones y proyectos) o profesional. `persona`: su ficha, si integra la comisión.
 * Teléfonos tal como se escriben en Bolivia ("71402980", "3 3222080"); el enlace agrega el +591.
 */
const aliados = defineCollection({
	loader: glob({ pattern: '*.yaml', base: './src/content/aliados', generateId: sinExtension }),
	schema: ({ image }) =>
		z.object({
			nombre: z.string(),
			tipo: z.enum(['institucion', 'profesional']),
			imagen: image(),
			/** true = la imagen es una foto (se recorta en círculo); si no, un logo que se muestra completo. */
			imagen_es_foto: z.boolean().default(false),
			descripcion: z.object({ es: z.string(), en: z.string().optional(), pt: z.string().optional() }),
			ciudad: z.string().optional(),
			direccion: z.string().optional(),
			telefonos: z.array(z.string()).default([]),
			enlaces: z
				.object({ instagram: z.url().optional(), facebook: z.url().optional(), web: z.url().optional() })
				.default({}),
			persona: reference('personas').optional(),
			orden: z.number().default(100),
		}),
});

const textoTitulado = z.object({ titulo: z.string(), texto: z.string() });
/** Con `icono` opcional: uno de los nombres de src/datos/iconos.ts (titulo, investigacion, redes...). */
const textoConIcono = textoTitulado.extend({ icono: z.enum(NOMBRES_ICONOS).optional() });

/** Contenido estructurado de "Quiénes somos" (vista Nosotros.astro). */
const nosotros = z.object({
	/** Párrafos de presentación (arriba de todo). */
	presentacion: z.array(z.string()),
	objetivo: z.string(),
	/** Misión, visión y valores aprobados por la asociación (se muestran juntos, debajo del objetivo). */
	mision: z.string().optional(),
	vision: z.string().optional(),
	valores: z.array(z.string()).default([]),
	lineas: z.array(textoConIcono),
	congreso: z.object({ antetitulo: z.string(), titulo: z.string() }),
	evidencia: z.object({ titulo: z.string(), texto: z.string(), pilares: z.array(z.string()) }),
	principios: z.array(z.string()),
	/** Línea de tiempo. Año como texto para admitir "[PENDIENTE]". */
	hitos: z.array(z.object({ anio: z.string(), texto: z.string() })),
});

/** Contenido estructurado de "Membresía" (vista Membresia.astro). */
const membresia = z.object({
	categorias: z.array(z.object({ nombre: z.string(), participacion: z.string(), texto: z.string() })),
	beneficios: z.array(z.string()),
	cuota: z.object({ monto: z.number(), unidad: z.string(), texto: z.string(), detalles: z.array(textoTitulado) }),
	requisitos: z.array(z.object({ icono: z.enum(NOMBRES_ICONOS), texto: z.string() })),
	pasos: z.array(textoTitulado),
	solicitud: z.object({ titulo: z.string(), texto: z.string() }),
});

/** Una sección del sitio por su nombre en SECCIONES (src/i18n/rutas.ts): nosotros, eventos, membresia, contacto... */
const seccion = z.enum(Object.keys(SECCIONES) as [keyof typeof SECCIONES, ...(keyof typeof SECCIONES)[]]);

/**
 * "¿Por dónde empiezo?" de la portada: una tarjeta por tipo de visitante, con enlaces a las secciones que le sirven.
 * `ancla` lleva a un apartado de la sección (p. ej. `categorias` en Membresía).
 */
const camino = z.object({
	icono: z.enum(NOMBRES_ICONOS),
	titulo: z.string(),
	texto: z.string(),
	enlaces: z.array(z.object({ texto: z.string(), seccion, ancla: z.string().optional() })),
});

/** Textos de la portada (vista Inicio.astro), en src/content/paginas/{idioma}/inicio.md. */
const portada = z.object({
	antetitulo: z.string(),
	/**
	 * Título. Con `tresC` (lo actual): "Asociación Boliviana de" + "Terapias" en una línea dorada en cursiva y debajo,
	 * grandes, las tres C, cada una con una esfera del logo (roja, amarilla, verde; la última en cursiva).
	 * Sin `tresC`: "Asociación Boliviana de" (cursiva dorada) + `titulo` + `tituloCursiva` (cursiva).
	 */
	tituloPrevio: z.string(),
	titulo: z.string(),
	tituloCursiva: z.string().optional(),
	tresC: z.array(z.string()).length(3).optional(),
	bajada: z.string(),
	datos: z.array(z.string()).default([]),
	/** Franja de datos debajo de la presentación: un título corto y una línea que lo explica. */
	hechos: z.array(z.object({ titulo: z.string(), texto: z.string() })).default([]),
	/** Conceptos de la ciencia del comportamiento que pasan en la cinta animada. */
	conceptos: z.array(z.string()),
	/** `aviso`: nota destacada debajo de las tarjetas (p. ej. qué hacer en una emergencia). */
	caminos: z.object({ antetitulo: z.string(), titulo: z.string(), opciones: z.array(camino), aviso: z.string().optional() }).optional(),
	quienes: z.object({ antetitulo: z.string(), titulo: z.string(), texto: z.string(), puntos: z.array(textoConIcono) }),
	cita: z.object({ texto: z.string(), fuente: z.string() }),
	membresia: z.object({ antetitulo: z.string(), titulo: z.string(), texto: z.string(), beneficios: z.array(z.string()) }),
	/** Comisión directiva en la portada (las personas salen de src/content/personas/). */
	comision: z.object({ antetitulo: z.string(), titulo: z.string() }).optional(),
	/** Cómo se organiza la asociación: sus órganos, según el estatuto. */
	organizacion: z
		.object({ antetitulo: z.string(), titulo: z.string(), texto: z.string().optional(), organos: z.array(z.object({ nombre: z.string(), texto: z.string() })) })
		.optional(),
	/** Banda final de la portada, con el enlace al formulario de contacto. */
	contacto: z.object({ titulo: z.string(), texto: z.string() }).optional(),
	red: z.object({ antetitulo: z.string(), titulo: z.string(), texto: z.string() }),
});

/** Páginas institucionales: `src/content/paginas/{es,en,pt}/nombre.md`. `clave` es la sección donde se muestra. */
const paginas = defineCollection({
	loader: glob({ pattern: '{es,en,pt}/*.md', base: './src/content/paginas', generateId: sinExtension }),
	schema: ({ image }) =>
		z.object({
			titulo: z.string().max(100),
			clave: seccion,
			descripcion: z.string().max(160, 'La descripción para Google debe tener como máximo 160 caracteres.'),
			imagen: image().optional(),
			/** Solo en la página de Quiénes somos. */
			nosotros: nosotros.optional(),
			/** Solo en la página de Membresía. */
			membresia: membresia.optional(),
			/** Solo en la portada. */
			portada: portada.optional(),
			/** Preguntas frecuentes, en acordeón al final de la sección (por ahora, Membresía y Eventos). */
			preguntas: z.array(pregunta).default([]),
		}),
});

export const collections = { eventos, eventosTextos, blog, personas, paginas, aliados };
