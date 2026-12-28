// Las doce cintas. Se puede cambiar cualquier texto, quitar preguntas o añadir.
// Lo que no se cambia nunca es el identificador (la primera palabra de cada línea):
// une cada respuesta con su pregunta.
//   ['identificador', 'pregunta', 'pista']
//   { id, t, campos: [...] }   respuestas cortas
//   { id, t, p, foto: true }   una foto

const CINTAS = [
  {
    id: 'nina', titulo: 'Antes de ser mi madre',
    intro: 'Cuando yo llegué, tú ya llevabas media película. Ponme el principio.',
    preguntas: [
      ['nina-como', '¿Cómo eras de niña, según tú y según los demás?', 'No siempre coincide. A quién le dabas guerra y quién te defendía.'],
      ['nina-cama', '¿Dónde dormías y qué se veía desde tu cama?', 'Sola o con quién, qué ruidos había, qué pensabas antes de dormirte.'],
      ['nina-tarde', 'Cuéntame una tarde entera de cuando tenías nueve años.', 'Desde que salías del colegio hasta que te mandaban a la cama.'],
      ['nina-escondidas', '¿Qué hacías a escondidas?', 'Y si te pillaron, cómo acabó.'],
      ['nina-ser-nina', '¿Qué no te dejaban hacer por ser niña?', 'Y qué hacías tú con eso: tragar, protestar o hacerlo igual.'],
      ['nina-miedo', '¿Qué te daba miedo de verdad?', 'Una persona, una habitación, una hora del día. ¿Se lo contaste a alguien?'],
      ['nina-mayor', '¿Qué querías ser antes de que alguien te quitara la idea?', 'Quién te la quitó, o en qué momento la soltaste tú.'],
      ['nina-tesoro', '¿Qué cosa salvarías hoy de aquella casa?', 'No la más cara. La que más echas de menos.'],
      { id: 'nina-rapidas', t: 'Rebobina rápido: de pequeña', campos: ['Cómo te llamaban en casa', 'Tu mejor amiga', 'Una chuchería', 'Un olor', 'Una canción que sonaba siempre', 'Por qué te castigaban'] },
      { id: 'nina-foto', foto: true, t: 'Una foto tuya de niña', p: 'La que más se parezca a cómo eras por dentro.' },
    ],
  },
  {
    id: 'abuela', titulo: 'Tu madre',
    intro: 'Yo la conocí de abuela, o ni eso. Tú la conociste de madre, que es otra cosa.',
    preguntas: [
      ['abuela-mujer', 'Preséntame a tu madre como mujer, no como abuela.', 'Qué le gustaba, de qué se quejaba, cómo entraba en una habitación. Si te crio otra persona, háblame de ella.'],
      ['abuela-gesto', '¿Qué gesto suyo te descubres haciendo?', 'Con las manos, con la cara, al hablar por teléfono.'],
      ['abuela-frase', '¿Qué frase suya juraste no repetir y has repetido?', 'Y cuándo te diste cuenta.'],
      ['abuela-discutir', '¿Por qué discutíais?', 'La pelea que volvía siempre, aunque cambiara la excusa.'],
      ['abuela-callo', '¿Qué crees que nunca te contó?', 'Lo que intuías, lo que supiste tarde, lo que todavía te preguntas.'],
      ['abuela-queria', '¿Cómo te demostraba que te quería?', 'A lo mejor no lo decía. ¿En qué se le notaba?'],
      ['abuela-cuidar', '¿Hubo un día en que empezaste a cuidarla tú a ella?', 'Cómo fue ese cambio y qué te costó más.'],
      ['abuela-perdon', '¿Hay algo que le perdonaste tarde, o que aún no?', 'No hace falta dejarlo bonito.'],
      ['abuela-hora', 'Si pudieras sentarte una hora con ella cuando tenía tu edad, ¿qué le preguntarías?', 'Tu edad de ahora. Las dos de igual a igual.'],
      { id: 'abuela-foto', foto: true, t: 'Una foto de las dos', p: 'Cuéntame qué estaba pasando justo antes o justo después.' },
    ],
  },
  {
    id: 'quince', titulo: 'Quince años',
    intro: 'Dale a esta cinta sin miedo, que ya no te puedo castigar.',
    preguntas: [
      ['quince-espejo', '¿Qué veías en el espejo a los quince?', 'Y qué ves tú ahora si miras una foto de esa chica.'],
      ['quince-regla', '¿Quién te explicó lo de la regla, y cómo?', 'Si es que alguien te lo explicó.'],
      ['quince-ropa', '¿Qué te ponías para salir y qué decían en casa?', 'Lo que llevabas al salir por la puerta y lo que llevabas dos calles después.'],
      ['quince-beso', '¿Cómo fue tu primer beso?', 'Con quién, dónde, y si fue para tanto.'],
      ['quince-mentira', '¿Cuál es la mentira más gorda que colaste en casa?', 'Prescribió hace años. Puedes confesar.'],
      ['quince-cancion', '¿Qué canción ponías una y otra vez, y por quién?', 'La que hoy todavía te lleva allí en dos segundos.'],
      ['quince-amigas', '¿Quiénes eran las tuyas y qué fue de ellas?', 'A cuál llamarías esta noche si supieras su número.'],
      ['quince-planta', '¿Cuándo te plantaste por primera vez?', 'Ante quién, por qué, y qué pasó luego.'],
      ['quince-aviso', '¿Qué le dirías a esa chica? ¿Y qué te callarías para que lo descubra sola?', ''],
      { id: 'quince-rapidas', t: 'Rebobina rápido: aquellos años', campos: ['Un póster en la pared', 'Un peinado del que te arrepientes', 'Una película', 'La hora de volver a casa', 'El sitio donde quedabais', 'Algo que te daba muchísima vergüenza'] },
    ],
  },
  {
    id: 'vuelo', titulo: 'Con las llaves en la mano',
    intro: 'Esa época en la que nadie te esperaba levantada. Cuéntame quién eras entonces.',
    preguntas: [
      ['vuelo-casa', '¿Cómo y por qué te fuiste de casa de tus padres?', 'La maleta, la despedida, la primera noche fuera.'],
      ['vuelo-dinero', '¿En qué gastaste el primer dinero que ganaste tú?', 'De dónde salió y cuánto te duró.'],
      ['vuelo-noche', 'Cuéntame la mejor noche de tu juventud.', 'De las que empiezan sin plan. Con quién, dónde y a qué hora volviste.'],
      ['vuelo-viaje', '¿Cuál fue tu primer viaje sin la familia?', 'Qué descubriste de ti estando lejos.'],
      ['vuelo-locura', '¿Qué es lo más loco que has hecho y volverías a hacer?', 'Con todos los detalles que hasta hoy me has ahorrado.'],
      ['vuelo-camino', '¿Qué camino estuviste a punto de coger y no cogiste?', 'Una ciudad, un trabajo, una persona. ¿Piensas en ello?'],
      ['vuelo-libre', '¿Cuándo te sentiste libre de verdad por primera vez?', 'Puede ser un momento tonto: una calle, una moto, una ventana abierta.'],
      ['vuelo-cambio', '¿Qué cosa de entonces no entendería la gente de mi edad?', 'Lo que era normal y hoy parece mentira. Para bien o para mal.'],
      { id: 'vuelo-foto', foto: true, t: 'Una foto pasándotelo bien, antes de mí', p: 'Quién la hizo y de qué te estabas riendo.' },
    ],
  },
  {
    id: 'querer', titulo: 'Querer',
    intro: 'De esto casi nunca hablamos. Cuenta hasta donde te apetezca.',
    preguntas: [
      ['querer-primero', '¿Quién fue tu primer amor serio?', 'Cómo empezó, qué tenía, cómo terminó.'],
      ['querer-padre', 'La historia de mi padre y tú, contada por ti.', 'La versión que quieras: la bonita, la verdadera o la corta. Y si no te apetece, pasa a la siguiente.'],
      ['querer-notar', '¿En qué notas tú que alguien te quiere?', 'Lo pequeño. Lo que hace, no lo que dice.'],
      ['querer-roto', '¿Quién te rompió el corazón y cómo lo pegaste?', 'Qué hiciste esas semanas. Quién estuvo ahí.'],
      ['querer-aguantar', '¿Qué aguantaste tú que no quieres que aguante yo?', 'Dímelo claro, que a veces lo insinúas.'],
      ['querer-nadie', '¿Qué te habría gustado que alguien te contara sobre el sexo y el deseo?', 'Lo que tuviste que aprender sola.'],
      ['querer-largo', '¿Qué es lo que nadie te cuenta de vivir muchos años con alguien?', 'O de decidir no hacerlo.'],
      ['querer-callado', '¿A quién quisiste y no se lo dijiste?', 'Vale amor, vale amistad, vale familia.'],
      ['querer-ahora', '¿Quieres distinto ahora que hace treinta años?', 'Qué pides, qué das y qué ya no perdonas.'],
      { id: 'querer-rapidas', t: 'Rebobina rápido: amores', campos: ['Un piropo que recuerdes', 'Una canción de los dos, seáis quienes seáis', 'La cita más desastrosa', 'Algo que te derrite', 'Algo que te apaga en el acto', 'Una carta o un mensaje que guardas'] },
    ],
  },
  {
    id: 'llegada', titulo: 'Entro yo en la cinta',
    intro: 'Yo salgo en esta historia, pero no me acuerdo de nada. Tú sí.',
    preguntas: [
      ['llegada-noticia', '¿Dónde estabas cuando supiste que venía yo, y qué fue lo primero que pensaste?', 'La verdad, también si fue un susto.'],
      ['llegada-espera', '¿Cómo fue esperarme?', 'El cuerpo, la cabeza, los antojos, el miedo. Si llegué de otra manera, cuéntame esa espera.'],
      ['llegada-dia', 'Cuéntame el día en que nos vimos por primera vez.', 'Con horas, con nombres y con el tiempo que hacía.'],
      ['llegada-nombre', '¿Por qué me llamo como me llamo?', 'Qué otros nombres había y quién perdió la discusión.'],
      ['llegada-meses', '¿Cómo fueron los primeros meses para ti? Para ti, no para mí.', 'Quién te ayudó, quién opinaba demasiado, cuándo dormiste.'],
      ['llegada-perdiste', '¿Qué perdiste al hacerte madre?', 'Se puede querer mucho a alguien y echar de menos cosas.'],
      ['llegada-encontraste', '¿Y qué encontraste que no esperabas?', 'De ti, no solo de mí.'],
      ['llegada-cuesta', '¿Qué edad mía se te hizo más cuesta arriba?', 'Qué hacía yo y qué te pasaba a ti por dentro.'],
      ['llegada-culpa', '¿De qué te has sentido culpable conmigo sin que yo lo supiera?', 'Igual ni me enteré. Igual puedo quitártelo.'],
      { id: 'llegada-foto', foto: true, t: 'Una foto de las dos cuando yo era pequeña', p: 'Qué día era y qué te pasaba por la cabeza.' },
    ],
  },
  {
    id: 'nosotras', titulo: 'Tú y yo',
    intro: 'Esta es la cinta difícil de grabar. También es la que más ganas tengo de oír.',
    preguntas: [
      ['nosotras-iguales', '¿En qué nos parecemos, aunque a las dos nos fastidie?', 'Un gesto, un genio, una manera de callarnos.'],
      ['nosotras-distintas', '¿Qué tengo yo que te habría gustado tener a ti?', 'Y al revés, si te animas.'],
      ['nosotras-pelea', '¿Qué pelea nuestra te dolió más?', 'Cómo la viviste tú cuando cerré la puerta.'],
      ['nosotras-orgullo', '¿Cuándo te sentiste orgullosa de mí y no me lo dijiste?', 'Aún estás a tiempo.'],
      ['nosotras-entender', '¿Qué no entiendes de mi vida?', 'Pregúntamelo aquí. Te contestaré.'],
      ['nosotras-sueno', '¿Qué te quita el sueño de mí?', 'Sin suavizarlo.'],
      ['nosotras-volver', '¿Qué rato nuestro volverías a vivir tal cual?', 'Uno normal, de los que nadie fotografió.'],
      ['nosotras-pedir', '¿Qué te gustaría pedirme y no te atreves?', 'Más llamadas, menos prisa, un viaje, silencio.'],
      ['nosotras-aprendiste', '¿Qué has aprendido de mí?', 'Que algo habrá.'],
      { id: 'nosotras-rapidas', t: 'Rebobina rápido: nosotras dos', campos: ['Una palabra para mí a los cinco años', 'Una para mí a los quince', 'Una para mí hoy', 'Lo que más te río', 'Lo que más te desespera', 'Un plan pendiente'] },
    ],
  },
  {
    id: 'trabajo', titulo: 'Todo lo que hacías a la vez',
    intro: 'Yo solo veía que la cena estaba. Cuéntame lo que había detrás.',
    preguntas: [
      ['trabajo-todos', '¿Qué trabajos has hecho, contando los que nadie te pagó?', 'Todos. Haz la lista larga, que se vea.'],
      ['trabajo-orgullo', '¿Qué has hecho muy bien sin que nadie te lo reconociera?', 'Aquí queda dicho.'],
      ['trabajo-dejaste', '¿Qué dejaste de lado por los demás?', 'Cuánto te costó y si alguien se dio cuenta.'],
      ['trabajo-trato', '¿Cuándo te trataron mal y qué hiciste?', 'En un trabajo, en una consulta, en un banco. Lo que contestaste o lo que te habría gustado contestar.'],
      ['trabajo-justo', '¿Cuál fue la época más justa de dinero?', 'Qué inventabas para llegar a fin de mes y qué disimulabas.'],
      ['trabajo-reparto', '¿Cómo se repartían las cosas en casa y cómo te habría gustado?', ''],
      ['trabajo-cansada', '¿Cuándo has estado más cansada en tu vida?', 'Qué te hacía levantarte igual.'],
      ['trabajo-empezar', 'Si empezaras hoy desde cero, ¿a qué te dedicarías?', 'Sin pensar si se puede.'],
      { id: 'trabajo-rapidas', t: 'Rebobina rápido: faena', campos: ['La tarea que más odias', 'La que te relaja', 'Tu primera jefa o tu primer jefe', 'Un truco de casa que solo sabes tú', 'Un lujo pequeño', 'Lo primero que harías con un mes libre'] },
    ],
  },
  {
    id: 'malas', titulo: 'Las noches malas',
    intro: 'Si alguna no la quieres contar aquí, márcala y me la cuentas en persona.',
    preguntas: [
      ['malas-ano', '¿Cuál ha sido el peor año de tu vida?', 'Qué pasó y cómo eran los días por dentro.'],
      ['malas-falta', '¿A quién echas de menos?', 'Qué le contarías si entrara ahora por la puerta.'],
      ['malas-llorar', '¿Dónde llorabas para que nadie te viera?', 'Creo que alguna vez me di cuenta.'],
      ['malas-molesta', '¿Qué es lo que más te ha molestado de la vida que te ha tocado?', 'No hace falta que lo compenses con algo bueno.'],
      ['malas-susto', '¿Qué susto te cambió la manera de vivir?', 'De salud, de dinero, de lo que sea.'],
      ['malas-arrepientes', '¿De qué te arrepientes?', 'De algo que hiciste o de algo que no.'],
      ['malas-rabia', '¿Qué te sigue dando rabia al recordarlo?', 'Aunque hayan pasado cuarenta años.'],
      ['malas-flote', '¿Quién o qué te sacó a flote?', 'Una amiga, una rutina, una frase, un perro.'],
      ['malas-oir', '¿Qué necesitabas oír entonces y nadie te dijo?', 'Me gustaría decírtelo yo, aunque llegue tarde.'],
    ],
  },
  {
    id: 'reir', titulo: 'La cara B: reírse',
    intro: 'Después de la anterior toca esta. Sube el volumen.',
    preguntas: [
      ['reir-ataque', '¿Cuál ha sido tu ataque de risa más tonto?', 'De los de no poder parar en el peor sitio posible.'],
      ['reir-ridiculo', '¿Cuál es el ridículo más grande que has hecho?', 'Ya va haciendo gracia, ¿no?'],
      ['reir-dia', '¿Cuál fue un día redondo?', 'No tiene que ser una boda. Un día en que todo encajó.'],
      ['reir-comida', '¿Qué comida te sabe a estar bien?', 'Quién la hacía, en qué mesa y con quién alrededor.'],
      ['reir-amigas', '¿De qué os reís tus amigas y tú cuando no estamos los hijos?', 'Puedes cambiar los nombres.'],
      ['reir-mania', '¿Qué manía tuya nos desespera y piensas conservar?', 'Defiéndela.'],
      ['reir-baile', '¿Cuándo fue la última vez que bailaste con ganas?', 'Qué sonaba.'],
      { id: 'reir-rapidas', t: 'Rebobina rápido: buen humor', campos: ['Un chiste malo que te hace gracia', 'La persona que más te hace reír', 'Una fiesta memorable', 'Una compra absurda', 'Una palabra que solo decimos en casa', 'Un domingo perfecto'] },
      { id: 'reir-foto', foto: true, t: 'Una foto en la que te estés riendo de verdad', p: 'De las que salen movidas.' },
    ],
  },
  {
    id: 'ahora', titulo: 'La mujer que eres ahora',
    intro: 'Me sé de memoria a mi madre. A ti, hoy, te conozco menos.',
    preguntas: [
      ['ahora-sola', '¿Qué haces cuando estás sola en casa y nadie te ve?', 'Lo que te pones, lo que comes de pie, lo que cantas.'],
      ['ahora-cuerpo', '¿Cómo te llevas hoy con tu cuerpo?', 'Qué le agradeces y qué le reprochas.'],
      ['ahora-ganas', '¿Qué tienes ganas de hacer y por qué no lo has hecho?', 'Vamos a ver si tiene arreglo.'],
      ['ahora-igual', '¿Qué te ha dejado de importar con los años?', 'Y qué te importa ahora mucho más que antes.'],
      ['ahora-invisible', '¿Cuándo te has sentido invisible?', 'En la calle, en una mesa, en esta familia.'],
      ['ahora-mayor', '¿Qué te asusta de hacerte mayor? ¿Y qué te está gustando?', ''],
      ['ahora-cuidar', 'El día que te haga falta, ¿cómo quieres que te cuide?', 'Qué sí, qué no y qué ni se me ocurra.'],
      ['ahora-quien', '¿Quién eres cuando no eres madre de nadie?', 'Tómate tu tiempo con esta.'],
      { id: 'ahora-rapidas', t: 'Rebobina rápido: hoy', campos: ['Lo primero que haces al despertarte', 'Un capricho', 'Lo último que te emocionó', 'Alguien a quien admiras', 'Tu rincón de la casa', 'Lo que harías mañana si no tuvieras nada que hacer'] },
      { id: 'ahora-foto', foto: true, t: 'Una foto de hoy mismo', p: 'Sin peinarte ni nada. Dentro de veinte años me va a encantar.' },
    ],
  },
  {
    id: 'play', titulo: 'Para volver a oírte',
    intro: 'La última. La que voy a poner más veces.',
    preguntas: [
      ['play-nunca', '¿Qué quieres que sepa de ti que nunca te he preguntado?', 'Aquí cabe lo que se me ha pasado.'],
      ['play-aprendido', '¿Qué has aprendido tú que no venía en ningún sitio?', 'Una cosa que te haya servido de verdad.'],
      ['play-receta', 'Dame una receta tuya como si estuviéramos las dos en la cocina.', 'Con los «a ojo» y los «hasta que huela».'],
      ['play-objeto', '¿Qué cosa tuya quieres que guarde y qué historia tiene?', 'Un anillo, una olla, un pañuelo.'],
      ['play-cancion', '¿Con qué canción quieres que me acuerde de ti?', 'Y por qué esa. Si te atreves, cántame un trozo.'],
      ['play-fuerzas', 'Cuando me falten fuerzas, ¿qué me dirías?', 'Lo pondré justo ese día.'],
      ['play-perdon', '¿Hay algo que quieras pedirme perdón o que quieras perdonarme?', ''],
      ['play-recuerdo', '¿Cómo quieres que te recuerde?', 'No como en un discurso. Un momento, una postura, una frase.'],
      ['play-turno', 'Ahora tú: pregúntame algo.', 'Lo que quieras. Te contesto con otra cinta.'],
      ['play-veinte', 'Déjame un mensaje para dentro de veinte años.', 'Grábalo con tu voz, por favor.'],
    ],
  },
];

let n = 0;
export const cintas = CINTAS.map((c, i) => ({
  ...c, i,
  preguntas: c.preguntas.map((q, j) => {
    const x = Array.isArray(q) ? { id: q[0], t: q[1], p: q[2] } : q;
    return { id: x.id, t: x.t, p: x.p || '', tipo: x.campos ? 'rapidas' : x.foto ? 'foto' : 'larga', campos: x.campos || [], cap: i, j, n: n++ };
  }),
}));
export const preguntas = cintas.flatMap((c) => c.preguntas);
