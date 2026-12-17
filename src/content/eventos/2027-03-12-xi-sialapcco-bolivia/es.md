---
titulo: XI SIALAPCCO Bolivia
resumen: El simposio internacional de ALAPCCO llega a Bolivia. 12 y 13 de marzo de 2027 en el Hotel Radisson de Santa Cruz de la Sierra, con especialistas de América Latina.
# [PENDIENTE: lema o tema central del XI SIALAPCCO → agregar aquí como `lema: ...`]
# Ventana de anuncio que aparece al entrar a la web (diseño "Web · banner de portada", 22/11/2026). Para quitarla,
# borrar este bloque. Para que deje de salir sola en una fecha: `hasta: "AAAA-MM-DDT23:59-04:00"`.
anuncio:
  antetitulo: Simposio internacional ALAPCCO
  titulo:
    realce: XI
    texto: SIALAPCCO
    cursiva: Bolivia
  # Sello y nota que cambian solos con la etapa de pago (`etapas`); pasada la última fecha, quedan `sello` y `nota`.
  sello:
    - YA ESTÁ
    - ABIERTA
    - inscríbete
  etapas:
    - hasta: "2027-01-06T23:59-04:00"
      sello:
        - PAGO
        - SÚPER
        - anticipado
      nota: Tarifa preferencial hasta el 6 de enero
    - hasta: "2027-02-22T23:59-04:00"
      sello:
        - YA ESTÁ
        - PREVENTA
        - abierta
      nota: Pago anticipado hasta el 22 de febrero
  boton: Quiero inscribirme
  nota: Por primera vez en Bolivia
  logo_aliado: ./alapcco-blanco.png
  nombre_aliado: ALAPCCO
# Arriba del título de la cabecera: quién promueve el simposio (logo blanco).
sello_cabecera:
  rotulo: Un simposio de
  logo: ./alapcco-blanco.png
  nombre: ALAPCCO
  url: https://alapcco.com/
seminario:
  cuenta_regresiva: Faltan
  datos_clave:
    - icono: calendario
      titulo: 12 y 13 de marzo
      texto: Dos jornadas completas en 2027
    - icono: ubicacion
      titulo: Hotel Radisson
      texto: Santa Cruz de la Sierra, Bolivia
    - icono: globo
      titulo: Ponentes
      texto: De Bolivia, Paraguay, Colombia, Brasil y Panamá
    - icono: documento
      titulo: Certificado digital
      texto: Para quienes participan
  presentacion:
    antetitulo: El simposio
    titulo: ¿Qué es el SIALAPCCO?
    sellos:
      promueve: Un simposio de
      organiza: Organiza en Bolivia
  # Los cuatro formatos del afiche (16/12/2026); las conferencias y los talleres van en `ponentes`.
  # [PENDIENTE: programa académico. Pedido de ALAPCCO (23/11/2026): sin cantidad de conferencias, talleres ni mesas
  #  redondas hasta cerrar el programa. Cuando se defina, agregar `cifra: "N"` a cada formato (sube desde 0)]
  formatos:
    lista:
      - dibujo: mesa
        titulo: Mesas redondas
        texto: Con profesionales de Bolivia y de la región.
      - dibujo: poster
        titulo: Presentación de pósteres
        texto: Muestra tu trabajo y conversa con quienes se acercan a verlo.
      - dibujo: oral
        titulo: Presentaciones orales
        # [PENDIENTE: criterios, fechas y forma de envío de pósteres y presentaciones orales]
        texto: Pronto publicaremos los criterios y las fechas de envío.
      - dibujo: red
        titulo: Networking
        texto: Oportunidades para conocer a colegas de otros países.
  # Ponentes confirmados (afiche del 16/12/2026). Para sumar a alguien: su foto vertical (640 × 800) en `ponentes/` y
  # una línea más. "\u00a0" es un espacio que no se corta: deja juntas dos palabras en el mismo renglón.
  # [PENDIENTE: tema y cargo de cada ponente; confirmar el apellido de Karen (el afiche dice "Szupsynski");
  #  fotos más grandes de Yessica Pinzón y de Fredy Romero]
  ponentes:
    antetitulo: Ponentes
    titulo: "Conferencias y\u00a0talleres"
    enlace: Conoce a los ponentes
    cierre: 12 y 13 de marzo · Hotel Radisson
    # Misma foto de la cabecera (su crédito ya sale arriba), recortada sobre la catedral.
    fondo: ./ponentes/fondo.webp
    lista:
      - { nombre: Guillermo Rivera, pais: bo, foto: ./ponentes/guillermo-rivera.webp }
      - { nombre: María Celeste Airaldi, pais: py, foto: ./ponentes/maria-celeste-airaldi.webp }
      - { nombre: Fredy Romero, pais: co, foto: ./ponentes/fredy-romero.webp }
      - { nombre: "Karen P. Del\u00a0Río Szupszynski", pais: br, foto: ./ponentes/karen-szupszynski.webp }
      - { nombre: Yessica Pinzón, pais: pa, foto: ./ponentes/yessica-pinzon.webp }
  # Ediciones según la página de historia de ALAPCCO (alapcco.com/historia) y, la IX, según ASPETECC.
  # [PENDIENTE: que ALAPCCO confirme la lista y si Bolivia lo recibe por primera vez]
  historia:
    antetitulo: Historia
    titulo: De Buenos Aires a Santa Cruz de la Sierra
    texto: Desde 2019, el simposio recorre América Latina. Bolivia lo recibe por primera vez.
    # lon / lat: coordenadas de cada ciudad, para el mapa del recorrido (las ediciones en línea no van en el mapa).
    ediciones:
      - { edicion: I, anio: 2019, lugar: "Buenos Aires, Argentina", lon: -58.4, lat: -34.6 }
      - { edicion: II, anio: 2021, lugar: En línea }
      - { edicion: III, anio: 2022, lugar: En línea }
      - { edicion: IV, anio: 2023, lugar: México, lon: -99.1, lat: 19.4 }
      - { edicion: V, anio: 2024, lugar: Guatemala, lon: -90.5, lat: 14.6 }
      - { edicion: VI, anio: 2024, lugar: Panamá, lon: -79.5, lat: 9 }
      - { edicion: VII, anio: 2024, lugar: Paraguay, lon: -57.6, lat: -25.3 }
      - { edicion: VIII, anio: 2025, lugar: Colombia, lon: -74.1, lat: 4.7 }
      - { edicion: IX, anio: 2025, lugar: "Lima, Perú", lon: -77, lat: -12 }
      - { edicion: X, anio: 2026, lugar: "Montevideo, Uruguay", lon: -56.2, lat: -34.9 }
      - { edicion: XI, anio: 2027, lugar: "Santa Cruz de la Sierra, Bolivia", lon: -63.2, lat: -17.8 }
  viaje:
    antetitulo: Sede y viaje
    titulo: Si vienes de otro país, te ayudamos a llegar
    texto: Santa Cruz de la Sierra es la ciudad más grande de Bolivia, cálida y verde. Aquí reunimos lo que necesitas para organizar tu viaje.
    # Fotos de Wikimedia Commons (licencias CC: se pueden usar nombrando al autor; el crédito sale al pie de la sección).
    fotos:
      - imagen: ./santa-cruz-catedral.webp
        alt: La catedral de Santa Cruz de la Sierra vista desde lo alto
        credito:
          autor: Parallelepiped09
          licencia: CC BY-SA 4.0
          url: https://commons.wikimedia.org/wiki/File:Catedral_Bas%C3%ADlica_Menor_de_San_Lorenzo,_Santa_Cruz_de_la_Sierra_recorte.jpg
      - imagen: ./santa-cruz-plaza.webp
        alt: Tajibos rosados en flor en la Plaza 24 de Septiembre
        credito:
          autor: Dan Lundberg
          licencia: CC BY-SA 2.0
          url: https://commons.wikimedia.org/wiki/File:20170803_Bolivia_0990_Santa_Cruz_sRGB_(37270707024).jpg
      - imagen: ./santa-cruz-tajibo.webp
        alt: Un tajibo en flor junto a la catedral
        credito:
          autor: Rômulo Gama Ferreira
          licencia: CC BY 2.0
          url: https://commons.wikimedia.org/wiki/File:Catedral_Metropolitana_Bas%C3%ADlica_Menor_de_San_Lorenzo_de_Santa_Cruz_-_Bolivia_(53041053638).jpg
    creditos: Fotos
    puntos:
      - icono: ubicacion
        titulo: La sede
        texto: Las dos jornadas son en el Hotel Radisson de Santa Cruz de la Sierra.
        enlace:
          texto: Ver en el mapa
          url: https://www.google.com/maps/search/?api=1&query=Hotel+Radisson+Santa+Cruz+de+la+Sierra
      - icono: avion
        titulo: Cómo llegar
        texto: El Aeropuerto Internacional Viru Viru (VVI) recibe vuelos de toda la región. Desde ahí, un taxi te lleva al hotel.
      - icono: cama
        titulo: Dónde alojarse
        # [PENDIENTE: si habrá tarifa especial para participantes en el hotel]
        texto: Puedes alojarte en la misma sede o cerca de ella. Si necesitas recomendaciones, escríbenos.
      - icono: billetera
        titulo: Pagos desde el exterior
        texto: Desde Bolivia pagas con QR y desde otros países, por PayPal, en dólares. Más abajo te explicamos cómo.
      - icono: dialogo
        titulo: Una persona que te responde
        texto: Escríbenos por WhatsApp al +591 71402980 y resolvemos tu consulta.
  inscripcion:
    antetitulo: Inscripción
    titulo: Reserva tu lugar
    texto: Los cupos son limitados. Inscribirte es simple, en tres pasos, y te acompaña una persona del equipo por WhatsApp.
    # Tarifas por los dos días, en tres etapas (pago súper anticipado agregado el 12/12/2026). La etapa en curso se
    # enciende y las vencidas se apagan solas en la fecha de `hasta`. Los mismos montos están en `costos` de
    # evento.yaml (para Google): si cambia uno, cambiar los dos.
    precios:
      etapas:
        - nombre: Pago súper anticipado
          corto: Súper anticipado
          fechas: Hasta el 6 de enero
          hasta: "2027-01-06T23:59-04:00"
        - nombre: Pago anticipado
          corto: Anticipado
          fechas: Del 7 de enero al 22 de febrero
          hasta: "2027-02-22T23:59-04:00"
        - nombre: Pago regular
          corto: Regular
          fechas: Desde el 23 de febrero
      rotulos:
        etapa: Etapa
        ahora: Vigente
        termino: Finalizada
        luego: Próxima
        ahorras: Ahorras
        quedan: Quedan {n} días
        queda_uno: Queda 1 día
        ultimo_dia: Último día
      grupos:
        - titulo: Desde Bolivia
          medio: En bolivianos · pagas con QR
          filas:
            - nombre: Estudiantes
              nota: Con constancia de estudios
              montos: [Bs 220, Bs 240, Bs 300]
            - nombre: Profesionales
              montos: [Bs 400, Bs 480, Bs 600]
        - titulo: Desde otros países
          medio: En dólares · pagas con PayPal
          filas:
            - nombre: Estudiantes
              nota: Con constancia de estudios
              montos: [USD 20, USD 25, USD 30]
            - nombre: Profesionales
              montos: [USD 40, USD 50, USD 60]
    pasos:
      tarifa:
        titulo: Elige tu tarifa
        texto: Las tarifas valen por los dos días y se actualizan en tres etapas; la vigente aparece resaltada. ¿No sabes cuál te corresponde? Escríbenos y te ayudamos.
      pago:
        titulo: Paga con QR o con PayPal
        texto: Usa el QR si pagas desde Bolivia, o PayPal si pagas desde otro país. Guarda tu comprobante.
      comprobante:
        titulo: Envía tu comprobante por WhatsApp
        texto: Mándanos la foto o captura del pago con tu nombre completo, tu país y la tarifa que elegiste. Te confirmamos la inscripción por el mismo chat.
      qr:
        titulo: "Desde Bolivia · QR"
        texto: Escanea el código con la app de tu banco. Si estás en el celular, descárgalo y súbelo desde tu galería.
        alt: Código QR del Banco Económico para pagar la inscripción al XI SIALAPCCO Bolivia
        descargar: Descargar QR
      paypal:
        titulo: "Desde otros países · PayPal"
        texto: Paga desde tu cuenta PayPal con el botón de abajo.
        boton: Pagar con PayPal
      # Sin nota sobre cuentas ni destinatarios: la página no explica el estado interno de la asociación
      # (pedido del 23/11/2026). Si hiciera falta un aviso, va con `nota:` aquí.
    incluye_titulo: Tu inscripción incluye
    incluye:
      - Las dos jornadas completas
      - Refrigerios en ambas jornadas
      - Credencial de participante
      - Certificado digital de participación
  organizan:
    antetitulo: Organizan
    texto: La Federación Latinoamericana de Psicoterapias Cognitivas y Conductuales (ALAPCCO) y la ABTCC, su grupo de trabajo en Bolivia.
  final:
    titulo: Nos vemos en Santa Cruz de la Sierra
    texto: XI SIALAPCCO Bolivia · 12 y 13 de marzo de 2027 · Hotel Radisson
    boton: Quiero recibir novedades
---

Es el **Simposio Internacional de Terapias Cognitivas Conductuales y Contextuales de ALAPCCO**, un espacio único que reúne a profesionales y estudiantes comprometidos con el avance de la psicoterapia basada en evidencia en Latinoamérica.

Cada edición se celebra en un país distinto. En 2027, Bolivia será sede de la undécima: la organiza la ABTCC, grupo de trabajo de ALAPCCO en el país.
