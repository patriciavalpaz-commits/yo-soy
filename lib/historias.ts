// HISTORIAS DE LA BIBLIA — una por semana, ~5 minutos cada una. Texto aprobado por la dueña
// (docs/producto/HISTORIAS-BIBLICAS.md); las citas son de la RV1909 TAL CUAL (public/biblia).
// Ilustraciones: las crea la dueña (docs/insumos/historias/) → public/imagenes/historias/.
// La primera es gratis para todas; las demás, del plan (se valida con /api/acceso, igual que el resto).

export type Bloque =
  | { tipo: "parrafo"; texto: string }
  | { tipo: "cita"; texto: string; ref: string; /** Las 2-3 frases que hay que recordar: van grandes. */ clave?: boolean }
  | { tipo: "imagen"; src: string; alt: string; posicion?: string };

export interface Seccion {
  titulo: string;
  bloques: Bloque[];
}

export interface Historia {
  id: string;
  titulo: string;
  /** "Para cuando…": la situación de vida a la que le habla. */
  para: string;
  minutos: number;
  /** Dónde está en la Biblia (texto) y a qué capítulo lleva el botón final. */
  pasaje: string;
  capitulo: { codigo: string; numero: number };
  portada: string;
  posicionPortada: string;
  /** Fecha (AAAA-MM-DD) desde la que se puede leer. Antes, "Próximamente". */
  publica: string;
  gratis: boolean;
  secciones: Seccion[];
  /** "Lo que esta historia te dice hoy". El tramo entre [b]…[/b] va en semibold. */
  hoy: string[];
  versiculoHoy: { texto: string; ref: string };
  oracion: string;
  /** Texto del botón final cuando el capítulo no es todo el pasaje ("Leer Génesis 45 completo"). */
  lectura?: string;
  /** Dibujo de la tarjeta mientras aún no se publica. */
  motivo?: Motivo;
  /** Historia narrada (voz + música suave), en /public/audio/historias. Sin esto, no se muestra "Escuchar". */
  audio?: { src: string; duracion: number };
}

const IMG = "/imagenes/historias";

export const HISTORIAS: Historia[] = [
  {
    id: "david-y-goliat",
    audio: { src: "/audio/historias/david-y-goliat.mp3", duracion: 322 },
    titulo: "David y Goliat",
    para: "Para cuando algo te parece demasiado grande",
    minutos: 5,
    pasaje: "1 Samuel 17",
    capitulo: { codigo: "1SA", numero: 17 },
    portada: `${IMG}/david-portada.jpg`,
    posicionPortada: "50% 12%",
    publica: "2026-12-15",
    gratis: true,
    secciones: [
      {
        titulo: "Un gigante en el valle",
        bloques: [
          {
            tipo: "parrafo",
            texto:
              "Dos ejércitos estaban frente a frente en un valle: de un lado Israel, del otro los filisteos. Y cada mañana y cada tarde, durante cuarenta días, salía un hombre enorme a gritarles.",
          },
          {
            tipo: "cita",
            texto:
              "Salió entonces un varón del campo de los Filisteos que se puso entre los dos campos, el cual se llamaba Goliath, de Gath, y tenía de altura seis codos y un palmo.",
            ref: "1 Samuel 17:4",
          },
          {
            tipo: "parrafo",
            texto:
              "Casi tres metros de alto, con armadura de bronce y una lanza pesadísima. Desafiaba a que alguien peleara con él. Y nadie se atrevía.",
          },
          {
            tipo: "cita",
            texto: "Y oyendo Saúl y todo Israel estas palabras del Filisteo, conturbáronse, y tuvieron gran miedo.",
            ref: "1 Samuel 17:11",
          },
        ],
      },
      {
        titulo: "Un muchacho con una canasta de pan",
        bloques: [
          { tipo: "imagen", src: `${IMG}/david-ovejas.jpg`, alt: "El joven pastor David cuida a sus ovejas con un cordero en brazos" },
          {
            tipo: "parrafo",
            texto:
              "David no era soldado. Era el hermano menor, el que cuidaba las ovejas de su papá. Ese día solo había ido a llevarles comida a sus hermanos. Pero cuando oyó al gigante burlarse de Dios, algo se encendió en él.",
          },
          {
            tipo: "cita",
            texto: "Y dijo David a Saúl: No desmaye ninguno a causa de él; tu siervo irá y peleará con este Filisteo.",
            ref: "1 Samuel 17:32",
          },
          {
            tipo: "parrafo",
            texto: "El rey Saúl lo miró y le dijo lo que cualquiera hubiera pensado: «Eres muy joven. Él es un guerrero desde siempre».",
          },
        ],
      },
      {
        titulo: "Lo que David ya había vivido con Dios",
        bloques: [
          {
            tipo: "parrafo",
            texto:
              "David no respondió hablando de su fuerza. Habló de su historia con Dios. Contó que, cuidando las ovejas, un león y un oso habían venido a llevarse un cordero, y que Dios lo había librado.",
          },
          {
            tipo: "cita",
            texto:
              "Jehová que me ha librado de las garras del león y de las garras del oso, él también me librará de la mano de este Filisteo.",
            ref: "1 Samuel 17:37",
            clave: true,
          },
          {
            tipo: "parrafo",
            texto: "Saúl le ofreció su armadura, pero a David le quedaba grande y no podía ni caminar. Se la quitó. Fue como era.",
          },
        ],
      },
      {
        titulo: "Cinco piedras del arroyo",
        bloques: [
          { tipo: "imagen", src: `${IMG}/david-piedras.jpg`, alt: "Las manos de David recogen cinco piedras lisas de un arroyo" },
          {
            tipo: "cita",
            texto:
              "Tomó su cayado en su mano, y escogióse cinco piedras lisas del arroyo, y púsolas en el saco pastoril […] y con su honda en su mano vase hacia el Filisteo.",
            ref: "1 Samuel 17:40",
          },
          { tipo: "parrafo", texto: "Goliat se rió de él. Y David le respondió con la frase que hace famosa esta historia:" },
          {
            tipo: "cita",
            texto: "Tú vienes a mí con espada y lanza y escudo; mas yo vengo a ti en el nombre de Jehová de los ejércitos.",
            ref: "1 Samuel 17:45",
            clave: true,
          },
          { tipo: "imagen", src: `${IMG}/david-gigante.jpg`, alt: "David, pequeño y de espaldas, camina hacia la silueta lejana del gigante" },
          {
            tipo: "parrafo",
            texto:
              "David corrió hacia el gigante, puso una piedra en su honda y la lanzó. La piedra dio en la frente de Goliat, y el gigante cayó con el rostro en tierra.",
          },
          {
            tipo: "cita",
            texto: "Así venció David al Filisteo con honda y piedra […] sin tener David espada en su mano.",
            ref: "1 Samuel 17:50",
          },
        ],
      },
    ],
    hoy: [
      "Tu gigante quizá no mide tres metros. Puede ser una deuda, un diagnóstico, un hijo que te preocupa o el cansancio de llevarlo todo sola. Y como Israel en el valle, a veces lo único que sientes es miedo.",
      "David no ganó por ser el más fuerte, ni por tener la mejor armadura. Ganó porque [b]se acordó de lo que Dios ya había hecho[/b] por él, y fue con lo que tenía en la mano: una honda y cinco piedras.",
      "Hoy no necesitas tener todo resuelto. Recuerda una vez en que Dios te sostuvo. Él es el mismo de entonces.",
    ],
    versiculoHoy: { texto: "Porque de Jehová es la guerra.", ref: "1 Samuel 17:47" },
    oracion:
      "Señor, hoy tengo un gigante delante y a veces me da miedo. Recuérdame todo lo que ya hiciste por mí. No voy con mis fuerzas, voy en tu nombre. Pelea tú por mí. Amén.",
  },
  {
    id: "jose",
    audio: { src: "/audio/historias/jose.mp3", duracion: 341 },
    titulo: "José",
    para: "Para cuando la vida no tiene sentido",
    minutos: 5,
    pasaje: "Génesis 37 – 50",
    lectura: "Génesis 45",
    capitulo: { codigo: "GEN", numero: 45 },
    portada: `${IMG}/jose-portada.jpg`,
    posicionPortada: "50% 8%",
    publica: "2026-12-22",
    gratis: false,
    motivo: "suenos",
    secciones: [
      {
        titulo: "El hijo preferido y sus sueños",
        bloques: [
          {
            tipo: "parrafo",
            texto:
              "José tenía diecisiete años y era el hijo consentido de su papá, Jacob. Su papá le regaló una túnica especial, y eso a sus hermanos les dolió.",
          },
          {
            tipo: "cita",
            texto: "Y amaba Israel a José más que a todos sus hijos, porque le había tenido en su vejez: y le hizo una ropa de diversos colores.",
            ref: "Génesis 37:3",
          },
          {
            tipo: "parrafo",
            texto: "Además, José soñaba. Soñó que un día su familia se inclinaría ante él, y lo contó. Sus hermanos lo empezaron a odiar.",
          },
          {
            tipo: "cita",
            texto: "Y viendo sus hermanos que su padre lo amaba más que a todos sus hermanos, aborrecíanle, y no le podían hablar pacíficamente.",
            ref: "Génesis 37:4",
          },
        ],
      },
      {
        titulo: "Vendido por sus propios hermanos",
        bloques: [
          { tipo: "imagen", src: `${IMG}/jose-cisterna.jpg`, alt: "José, solo y sentado en el fondo de un pozo seco, iluminado por un haz de luz" },
          { tipo: "parrafo", texto: "Un día, lejos de casa, sus hermanos lo vieron venir. Le quitaron la túnica y lo tiraron a un pozo seco." },
          {
            tipo: "cita",
            texto: "Y tomáronlo, y echáronle en la cisterna; mas la cisterna estaba vacía, no había en ella agua.",
            ref: "Génesis 37:24",
          },
          {
            tipo: "parrafo",
            texto: "Después lo vendieron como esclavo a unos comerciantes que iban a Egipto. A su papá le dijeron que un animal lo había matado.",
          },
          {
            tipo: "cita",
            texto: "[…] y le vendieron a los Ismaelitas por veinte piezas de plata. Y llevaron a José a Egipto.",
            ref: "Génesis 37:28",
          },
        ],
      },
      {
        titulo: "Dios estaba con él, incluso en la cárcel",
        bloques: [
          { tipo: "imagen", src: `${IMG}/jose-carcel.jpg`, alt: "José consuela a otro preso en una cárcel de piedra donde entra un rayo de luz" },
          {
            tipo: "parrafo",
            texto:
              "En Egipto, José trabajó en la casa de un hombre importante. Hizo todo bien, pero lo acusaron de algo que no hizo y terminó en la cárcel. Sin culpa. Lejos de todo.",
          },
          {
            tipo: "cita",
            texto: "Mas Jehová fué con José, y extendió a él su misericordia, y dióle gracia en ojos del principal de la casa de la cárcel.",
            ref: "Génesis 39:21",
            clave: true,
          },
          { tipo: "parrafo", texto: "En la cárcel ayudó a un hombre del palacio, que le prometió acordarse de él. Pero se olvidó." },
          { tipo: "cita", texto: "Y el principal de los coperos no se acordó de José, sino que le olvidó.", ref: "Génesis 40:23" },
        ],
      },
      {
        titulo: "De la cárcel al palacio",
        bloques: [
          {
            tipo: "parrafo",
            texto:
              "Dos años después, el rey de Egipto tuvo unos sueños que nadie entendía. Ahí sí se acordaron de José. Lo sacaron corriendo de la cárcel, y él no se llevó el mérito:",
          },
          { tipo: "cita", texto: "No está en mí; Dios será el que responda paz a Faraón.", ref: "Génesis 41:16" },
          { tipo: "parrafo", texto: "El rey lo puso a cargo de todo Egipto. José tenía treinta años. Habían pasado trece desde el pozo." },
          { tipo: "cita", texto: "Tú serás sobre mi casa, y por tu dicho se gobernará todo mi pueblo.", ref: "Génesis 41:40" },
        ],
      },
      {
        titulo: "«Yo soy José»",
        bloques: [
          { tipo: "imagen", src: `${IMG}/jose-abrazo.jpg`, alt: "José, vestido de gobernador, abraza llorando a su hermano en un salón del palacio" },
          {
            tipo: "parrafo",
            texto:
              "Vino una gran hambre, y sus hermanos llegaron a Egipto a pedir comida. No lo reconocieron. José podía vengarse. En cambio, lloró y les dijo quién era.",
          },
          {
            tipo: "cita",
            texto:
              "Yo soy José vuestro hermano el que vendisteis para Egipto. Ahora pues, no os entristezcáis, ni os pese de haberme vendido acá; que para preservación de vida me envió Dios delante de vosotros.",
            ref: "Génesis 45:4-5",
            clave: true,
          },
        ],
      },
    ],
    hoy: [
      "Quizá alguien que querías te falló. Quizá hiciste todo bien y aun así te tocó el pozo, o la cárcel, o el olvido. Y te preguntas para qué.",
      "José tampoco entendía nada en el pozo. Pasaron trece años antes de ver el sentido. Pero en cada lugar, dice la Biblia, [b]Dios estaba con él[/b]. No lo sacó enseguida; lo acompañó todo el camino.",
      "Hoy no tienes que entender tu historia completa. Solo saber que no estás sola en el capítulo difícil.",
    ],
    versiculoHoy: { texto: "Vosotros pensasteis mal sobre mí, mas Dios lo encaminó a bien.", ref: "Génesis 50:20" },
    oracion:
      "Señor, hay cosas en mi vida que no entiendo y que me duelen. Tú estuviste con José en el pozo y en la cárcel; quédate conmigo también. Sana lo que otros me hicieron y lo que yo no puedo perdonar todavía. Encamina todo a bien. Amén.",
  },
  {
    id: "moises-y-el-mar",
    audio: { src: "/audio/historias/moises-y-el-mar.mp3", duracion: 305 },
    titulo: "Moisés y el mar",
    para: "Para cuando no ves salida",
    minutos: 5,
    pasaje: "Éxodo 14",
    capitulo: { codigo: "EXO", numero: 14 },
    portada: `${IMG}/moises-portada.jpg`,
    posicionPortada: "30% 20%",
    publica: "2026-12-29",
    gratis: false,
    motivo: "mar",
    secciones: [
      {
        titulo: "Un pueblo que clamaba",
        bloques: [
          {
            tipo: "parrafo",
            texto: "Por cientos de años, el pueblo de Israel vivió como esclavo en Egipto. Trabajaban sin descanso, y lloraban. Y Dios los escuchó.",
          },
          {
            tipo: "cita",
            texto:
              "Bien he visto la aflicción de mi pueblo que está en Egipto, y he oído su clamor a causa de sus exactores; pues tengo conocidas sus angustias.",
            ref: "Éxodo 3:7",
          },
          {
            tipo: "parrafo",
            texto:
              "Dios envió a Moisés a hablar con el faraón. Después de mucho, el faraón los dejó ir. Salieron de noche, familias enteras, con lo poco que tenían.",
          },
        ],
      },
      {
        titulo: "Entre el mar y el ejército",
        bloques: [
          { tipo: "imagen", src: `${IMG}/moises-orilla.jpg`, alt: "Familias del pueblo de Israel en la orilla del mar miran hacia atrás, donde se acerca una nube de polvo" },
          {
            tipo: "parrafo",
            texto:
              "Caminaron hasta llegar a la orilla del mar. Y entonces miraron atrás: el faraón se había arrepentido y venía detrás con todo su ejército y sus carros.",
          },
          {
            tipo: "cita",
            texto:
              "Y cuando Faraón se hubo acercado, los hijos de Israel alzaron sus ojos, y he aquí los Egipcios que venían tras ellos; por lo que temieron en gran manera, y clamaron los hijos de Israel a Jehová.",
            ref: "Éxodo 14:10",
          },
          {
            tipo: "parrafo",
            texto: "Adelante, el mar. Atrás, el ejército. No había salida. Y del miedo, le reclamaron a Moisés: «¿Para esto nos sacaste?».",
          },
        ],
      },
      {
        titulo: "«No teman, quédense quietos»",
        bloques: [
          { tipo: "parrafo", texto: "Moisés tampoco veía el camino. Pero se acordó de quién los había sacado de Egipto." },
          {
            tipo: "cita",
            texto: "No temáis; estáos quedos, y ved la salud de Jehová, que él hará hoy con vosotros.",
            ref: "Éxodo 14:13",
            clave: true,
          },
          {
            tipo: "parrafo",
            texto:
              "Esa noche, una columna de nube se puso entre el pueblo y el ejército. Para los egipcios era oscuridad; para Israel, luz. No se pudieron acercar en toda la noche.",
          },
        ],
      },
      {
        titulo: "Un camino donde no lo había",
        bloques: [
          { tipo: "imagen", src: `${IMG}/moises-camino.jpg`, alt: "Familias caminan por tierra seca entre dos murallas de agua turquesa" },
          { tipo: "parrafo", texto: "Dios le dijo a Moisés que extendiera su mano sobre el mar." },
          {
            tipo: "cita",
            texto:
              "E hizo Jehová que la mar se retirase por recio viento oriental toda aquella noche; y tornó la mar en seco, y las aguas quedaron divididas.",
            ref: "Éxodo 14:21",
          },
          { tipo: "parrafo", texto: "Y el pueblo caminó. Papás, mamás, abuelos, niños, por en medio del mar, en tierra seca." },
          {
            tipo: "cita",
            texto: "Entonces los hijos de Israel entraron por medio de la mar en seco, teniendo las aguas como muro a su diestra y a su siniestra.",
            ref: "Éxodo 14:22",
          },
        ],
      },
      {
        titulo: "Del otro lado, a cantar",
        bloques: [
          { tipo: "imagen", src: `${IMG}/moises-panderos.jpg`, alt: "María levanta un pandero y las mujeres bailan con ella en la orilla del mar al amanecer" },
          {
            tipo: "parrafo",
            texto:
              "Cuando llegaron a la otra orilla, estaban a salvo. María, la hermana de Moisés, tomó un pandero, y todas las mujeres salieron detrás de ella a cantar y a bailar.",
          },
          {
            tipo: "cita",
            texto: "Jehová es mi fortaleza, y mi canción, y hame sido por salud: éste es mi Dios, y a éste engrandeceré.",
            ref: "Éxodo 15:2",
            clave: true,
          },
        ],
      },
    ],
    hoy: [
      "Hay días en que miras adelante y ves el mar, y miras atrás y ves todo lo que te persigue: una deuda, un diagnóstico, una situación en casa que no cambia. Y no ves ninguna salida.",
      "El pueblo tampoco la veía, porque la salida no estaba a los lados: estaba [b]en medio del mar[/b]. Dios abrió un camino donde no había ninguno. Ellos solo tuvieron que confiar y dar el primer paso.",
      "Hoy no tienes que abrir el mar tú sola. Quédate quieta en Él, y da el paso que te toca hoy.",
    ],
    versiculoHoy: { texto: "Jehová peleará por vosotros, y vosotros estaréis quedos.", ref: "Éxodo 14:14" },
    oracion:
      "Señor, hoy no veo salida. Tengo miedo de lo que viene detrás y de lo que tengo delante. Tú abriste el mar para tu pueblo; abre camino también para mí. Dame calma para esperar y valor para dar el primer paso. Amén.",
  },
  {
    id: "rut",
    audio: { src: "/audio/historias/rut.mp3", duracion: 328 },
    titulo: "Rut",
    para: "Para cuando empiezas de nuevo",
    minutos: 5,
    pasaje: "Rut 1 – 4",
    lectura: "Rut 1",
    capitulo: { codigo: "RUT", numero: 1 },
    portada: `${IMG}/rut-portada.jpg`,
    posicionPortada: "40% 12%",
    publica: "2027-01-05",
    gratis: false,
    motivo: "trigo",
    secciones: [
      {
        titulo: "Lo perdió todo",
        bloques: [
          {
            tipo: "parrafo",
            texto:
              "Por una época de hambre, Noemí se fue con su esposo y sus dos hijos a vivir a otro país, Moab. Allí sus hijos se casaron con dos muchachas del lugar: Orfa y Rut. Pero con los años, Noemí enterró a su esposo y después a sus dos hijos.",
          },
          {
            tipo: "cita",
            texto: "Y murieron también los dos, Mahalón y Chelión, quedando así la mujer desamparada de sus dos hijos y de su marido.",
            ref: "Rut 1:5",
          },
          {
            tipo: "parrafo",
            texto:
              "Tres mujeres viudas, sin nada. Noemí decidió volver a su tierra, Belén, y les dijo a sus nueras que se quedaran con sus familias y rehicieran su vida.",
          },
        ],
      },
      {
        titulo: "«Donde tú vayas, iré yo»",
        bloques: [
          { tipo: "imagen", src: `${IMG}/rut-camino.jpg`, alt: "Rut camina del brazo de su suegra Noemí por un camino entre colinas al amanecer" },
          {
            tipo: "parrafo",
            texto:
              "Orfa, llorando, se despidió. Pero Rut no quiso dejar sola a su suegra. Le dijo unas palabras que hasta hoy se leen en muchas bodas:",
          },
          {
            tipo: "cita",
            texto:
              "No me ruegues que te deje, y me aparte de ti: porque donde quiera que tú fueres, iré yo; y donde quiera que vivieres, viviré. Tu pueblo será mi pueblo, y tu Dios mi Dios.",
            ref: "Rut 1:16",
            clave: true,
          },
          { tipo: "parrafo", texto: "Y las dos caminaron juntas hacia Belén. Una extranjera y una viuda, empezando de cero." },
        ],
      },
      {
        titulo: "Volver vacía",
        bloques: [
          {
            tipo: "parrafo",
            texto:
              "Cuando llegaron, la gente del pueblo reconoció a Noemí. Ella les pidió que ya no la llamaran así, sino «Mara», que significa amarga.",
          },
          { tipo: "cita", texto: "Yo me fuí llena, mas vacía me ha vuelto Jehová.", ref: "Rut 1:21" },
          { tipo: "parrafo", texto: "Pero la Biblia cuenta un detalle pequeño: llegaron justo cuando empezaba la cosecha." },
        ],
      },
      {
        titulo: "Espigas en un campo ajeno",
        bloques: [
          { tipo: "imagen", src: `${IMG}/rut-espigas.jpg`, alt: "Rut recoge espigas en un campo de cebada mientras Booz la mira con bondad" },
          {
            tipo: "parrafo",
            texto:
              "Para que tuvieran qué comer, Rut salió a recoger las espigas que los cosechadores dejaban caer. No conocía a nadie. Y, sin saberlo, entró al campo de Booz, un pariente de la familia.",
          },
          {
            tipo: "cita",
            texto:
              "Fué pues, y llegando, espigó en el campo en pos de los segadores: y aconteció por ventura, que la suerte del campo era de Booz, el cual era de la parentela de Elimelech.",
            ref: "Rut 2:3",
          },
          {
            tipo: "parrafo",
            texto: "Booz ya sabía todo lo que Rut había hecho por su suegra. La protegió, le dio comida de más y la bendijo:",
          },
          {
            tipo: "cita",
            texto:
              "Jehová galardone tu obra, y tu remuneración sea llena por Jehová Dios de Israel, que has venido para cubrirte debajo de sus alas.",
            ref: "Rut 2:12",
            clave: true,
          },
        ],
      },
      {
        titulo: "Una vida nueva",
        bloques: [
          { tipo: "imagen", src: `${IMG}/rut-noemi.jpg`, alt: "Noemí sostiene en su regazo a su nieto recién nacido mientras Rut sonríe a su lado" },
          {
            tipo: "parrafo",
            texto:
              "Con el tiempo, Booz se casó con Rut y tuvieron un hijo. Y Noemí, la que se había llamado «amarga», terminó con un nieto en los brazos. Las vecinas le decían:",
          },
          {
            tipo: "cita",
            texto:
              "El cual será restaurador de tu alma, y el que sustentará tu vejez; pues que tu nuera, la cual te ama y te vale más que siete hijos, le ha parido.",
            ref: "Rut 4:15",
          },
          { tipo: "parrafo", texto: "Ese niño se llamó Obed. Fue el abuelo del rey David." },
        ],
      },
    ],
    hoy: [
      "Quizá estás empezando de cero: después de una pérdida, de una separación, de un cambio de país, de un trabajo que se terminó. Y te sientes como Noemí: «me fui llena y volví vacía».",
      "Rut no tenía un gran plan. Solo fue fiel en lo pequeño: acompañar a quien quería y salir a recoger espigas. Y en ese paso sencillo, [b]Dios la llevó al campo correcto[/b]. Lo que parecía casualidad era Dios abriendo camino.",
      "Hoy no necesitas ver toda tu vida nueva. Da el paso pequeño de hoy, y deja que Él te cubra con sus alas.",
    ],
    versiculoHoy: { texto: "Que has venido para cubrirte debajo de sus alas.", ref: "Rut 2:12" },
    oracion:
      "Señor, hoy me toca empezar de nuevo y a veces me siento vacía. Como a Rut, guíame al lugar correcto aunque no lo vea todavía. Ayúdame a ser fiel en lo pequeño y cúbreme bajo tus alas. Convierte mi amargura en una vida nueva. Amén.",
  },
  {
    id: "ester",
    audio: { src: "/audio/historias/ester.mp3", duracion: 307 },
    titulo: "Ester",
    para: "Para cuando necesitas valor",
    minutos: 5,
    pasaje: "Ester 2 – 8",
    lectura: "Ester 4",
    capitulo: { codigo: "EST", numero: 4 },
    portada: `${IMG}/ester-portada.jpg`,
    posicionPortada: "45% 10%",
    publica: "2027-01-12",
    gratis: false,
    motivo: "corona",
    secciones: [
      {
        titulo: "Una huérfana en el palacio",
        bloques: [
          {
            tipo: "parrafo",
            texto:
              "Ester era una muchacha judía que vivía lejos de su tierra, en el reino de Persia. Había perdido a su papá y a su mamá, y la crió su primo Mardoqueo como si fuera su hija.",
          },
          { tipo: "cita", texto: "Y como su padre y su madre murieron, Mardochêo la había tomado por hija suya.", ref: "Ester 2:7" },
          { tipo: "parrafo", texto: "Un día, el rey buscó una nueva reina entre todas las jóvenes del reino. Y eligió a Ester." },
          { tipo: "cita", texto: "Y puso la corona real en su cabeza, e hízola reina en lugar de Vasthi.", ref: "Ester 2:17" },
          { tipo: "parrafo", texto: "Pero nadie en el palacio sabía que Ester era judía." },
        ],
      },
      {
        titulo: "Un decreto contra su pueblo",
        bloques: [
          { tipo: "imagen", src: `${IMG}/ester-noticia.jpg`, alt: "La reina Ester lee una carta con preocupación en un balcón del palacio" },
          {
            tipo: "parrafo",
            texto:
              "Amán, el hombre más poderoso después del rey, odiaba a los judíos. Engañó al rey y logró que firmara una ley para acabar con todo el pueblo de Ester en un solo día.",
          },
          {
            tipo: "cita",
            texto:
              "Y en cada provincia y lugar donde el mandamiento del rey y su decreto llegaba, tenían los Judíos grande luto, y ayuno, y lloro, y lamentación.",
            ref: "Ester 4:3",
          },
          {
            tipo: "parrafo",
            texto:
              "Mardoqueo le mandó un mensaje a Ester: tenía que hablar con el rey. Pero había un problema: quien entraba ante el rey sin ser llamado podía morir. Y a ella no la llamaba hacía un mes.",
          },
        ],
      },
      {
        titulo: "«¿Quién sabe si para esta hora…?»",
        bloques: [
          { tipo: "parrafo", texto: "Ester tuvo miedo. Y Mardoqueo le respondió con una pregunta que le cambió todo:" },
          { tipo: "cita", texto: "¿Y quién sabe si para esta hora te han hecho llegar al reino?", ref: "Ester 4:14", clave: true },
          { tipo: "parrafo", texto: "Quizá no era casualidad que ella estuviera justo ahí, justo en ese momento." },
        ],
      },
      {
        titulo: "«Si perezco, que perezca»",
        bloques: [
          { tipo: "imagen", src: `${IMG}/ester-oracion.jpg`, alt: "Ester ora de rodillas de noche junto a sus doncellas, a la luz de lámparas de aceite" },
          {
            tipo: "parrafo",
            texto:
              "Ester no escondió su miedo, pero tampoco se quedó paralizada. Pidió ayuda: que todo su pueblo orara y ayunara por ella tres días. Ella haría lo mismo con sus doncellas. Y después, iría.",
          },
          { tipo: "cita", texto: "Y así entraré al rey, aunque no sea conforme a la ley; y si perezco, que perezca.", ref: "Ester 4:16" },
        ],
      },
      {
        titulo: "El cetro de oro",
        bloques: [
          { tipo: "imagen", src: `${IMG}/ester-cetro.jpg`, alt: "La reina Ester toca la punta del cetro de oro que le extiende el rey en el salón del trono" },
          { tipo: "parrafo", texto: "Al tercer día, Ester se vistió de reina y se paró en el patio, frente al rey. Todo dependía de un gesto." },
          {
            tipo: "cita",
            texto: "Y el rey extendió a Esther el cetro de oro que tenía en la mano. Entonces se llegó Esther, y tocó la punta del cetro.",
            ref: "Ester 5:2",
            clave: true,
          },
          { tipo: "parrafo", texto: "El rey la escuchó. Ester contó la verdad, el plan de Amán se descubrió, y su pueblo fue salvado." },
          { tipo: "cita", texto: "Los Judíos tuvieron luz y alegría, y gozo y honra.", ref: "Ester 8:16" },
        ],
      },
    ],
    hoy: [
      "A veces Dios te pone en un lugar, en tu casa, en tu trabajo, en tu familia, justo para un momento difícil. Y te toca hablar, defender a alguien o tomar una decisión que da miedo.",
      "Ester tuvo miedo, y no lo escondió. Pidió que oraran por ella, oró ella misma, y después dio el paso. [b]El valor no es no tener miedo: es ir con miedo, pero de la mano de Dios.[/b]",
      "Hoy no tienes que sentirte valiente. Pide oración, ora tú, y da el paso. Quizá estás donde estás para esta hora.",
    ],
    versiculoHoy: { texto: "El mes que se les tornó de tristeza en alegría, y de luto en día bueno.", ref: "Ester 9:22" },
    oracion:
      "Señor, me toca hacer algo que me da miedo. Tú sabes por qué estoy donde estoy. Dame el valor de Ester: que no me esconda, que te busque primero y que después dé el paso. Pon gracia en mí delante de quien tenga que hablar. Amén.",
  },
  {
    id: "daniel",
    audio: { src: "/audio/historias/daniel.mp3", duracion: 309 },
    titulo: "Daniel",
    para: "Para cuando tienes miedo",
    minutos: 5,
    pasaje: "Daniel 6",
    capitulo: { codigo: "DAN", numero: 6 },
    portada: `${IMG}/daniel-portada.jpg`,
    posicionPortada: "45% 18%",
    publica: "2027-01-19",
    gratis: false,
    motivo: "escudo",
    secciones: [
      {
        titulo: "Un hombre fiel en tierra extranjera",
        bloques: [
          {
            tipo: "parrafo",
            texto:
              "Daniel vivía en Babilonia, lejos de su tierra, desde que era muchacho. Ya mayor, servía al rey Darío, y lo hacía tan bien que el rey pensaba ponerlo a cargo de todo el reino.",
          },
          {
            tipo: "cita",
            texto:
              "Pero el mismo Daniel era superior a estos gobernadores y presidentes, porque había en él más abundancia de espíritu: y el rey pensaba de ponerlo sobre todo el reino.",
            ref: "Daniel 6:3",
          },
          { tipo: "parrafo", texto: "Los otros gobernadores le tenían envidia. Buscaron algún error para acusarlo, pero no encontraron nada." },
          {
            tipo: "cita",
            texto: "Mas no podían hallar alguna ocasión o falta, porque él era fiel, y ningún vicio ni falta fué en él hallado.",
            ref: "Daniel 6:4",
          },
        ],
      },
      {
        titulo: "Una ley con trampa",
        bloques: [
          {
            tipo: "parrafo",
            texto:
              "Entonces inventaron una trampa. Convencieron al rey de firmar una ley: durante treinta días, nadie podía orar a ningún dios ni pedirle nada a nadie, solo al rey. Quien desobedeciera sería echado al foso de los leones.",
          },
          { tipo: "cita", texto: "Firmó pues el rey Darío la escritura y el edicto.", ref: "Daniel 6:9" },
        ],
      },
      {
        titulo: "Abrió sus ventanas y oró",
        bloques: [
          { tipo: "imagen", src: `${IMG}/daniel-ventana.jpg`, alt: "Daniel ora de rodillas frente a una ventana abierta con luz de tarde" },
          {
            tipo: "parrafo",
            texto: "Daniel se enteró de la ley. Y en vez de esconderse, hizo lo de siempre: fue a su casa, abrió sus ventanas, se arrodilló y oró.",
          },
          {
            tipo: "cita",
            texto: "Hincábase de rodillas tres veces al día, y oraba, y confesaba delante de su Dios, como lo solía hacer antes.",
            ref: "Daniel 6:10",
            clave: true,
          },
          { tipo: "parrafo", texto: "Sus enemigos lo encontraron orando y fueron directo a acusarlo con el rey." },
        ],
      },
      {
        titulo: "La noche en el foso",
        bloques: [
          { tipo: "imagen", src: `${IMG}/daniel-foso.jpg`, alt: "Daniel descansa en paz dentro del foso mientras los leones duermen a su alrededor" },
          {
            tipo: "parrafo",
            texto:
              "Al rey le dolió muchísimo. Trató hasta la puesta del sol de salvar a Daniel, pero no podía cambiar su propia ley. Antes de que lo bajaran al foso, el rey le dijo:",
          },
          { tipo: "cita", texto: "El Dios tuyo, a quien tú continuamente sirves, él te libre.", ref: "Daniel 6:16" },
          { tipo: "parrafo", texto: "Pusieron una piedra sobre la entrada. Esa noche el rey no comió, no quiso música y no pudo dormir." },
        ],
      },
      {
        titulo: "A la mañana siguiente",
        bloques: [
          { tipo: "imagen", src: `${IMG}/daniel-amanecer.jpg`, alt: "Al amanecer, el rey ayuda a Daniel a salir sano del foso" },
          {
            tipo: "parrafo",
            texto:
              "Apenas amaneció, el rey corrió al foso y lo llamó con voz triste: «Daniel, ¿tu Dios te pudo librar?». Y desde abajo se oyó la voz de Daniel:",
          },
          {
            tipo: "cita",
            texto: "El Dios mío envió su ángel, el cual cerró la boca de los leones, para que no me hiciesen mal.",
            ref: "Daniel 6:22",
            clave: true,
          },
          { tipo: "parrafo", texto: "Lo sacaron del foso sin un solo rasguño." },
          { tipo: "cita", texto: "Y ninguna lesión se halló en él, porque creyó en su Dios.", ref: "Daniel 6:23" },
        ],
      },
    ],
    hoy: [
      "El miedo suele llegar de noche: cuando todo está en silencio y piensas en lo que puede pasar. Quizá hoy tienes tu propio foso: una cita médica, un problema en el trabajo, alguien que te quiere hacer daño.",
      "Daniel no oró por primera vez el día del problema. Oraba [b]tres veces al día, como lo solía hacer antes[/b]. Esa costumbre de buscar a Dios cada día fue lo que lo sostuvo en la noche más oscura. Y Dios no lo sacó del foso de inmediato: cerró la boca de los leones mientras él estaba adentro.",
      "Tu ratito de oración de cada día no es poca cosa. Es lo que te sostiene cuando llega la noche.",
    ],
    versiculoHoy: { texto: "Que salva y libra, y hace señales y maravillas en el cielo y en la tierra.", ref: "Daniel 6:27" },
    oracion:
      "Señor, tengo miedo de lo que viene. Como Daniel, quiero buscarte cada día, en lo bueno y en lo difícil. Si tengo que pasar por un foso, quédate conmigo adentro y cierra la boca de los leones. Dame paz para dormir esta noche. Amén.",
  },
  {
    id: "jonas",
    audio: { src: "/audio/historias/jonas.mp3", duracion: 282 },
    titulo: "Jonás",
    para: "Para cuando te alejaste de Dios",
    minutos: 5,
    pasaje: "Jonás 1 – 3",
    lectura: "Jonás 2",
    capitulo: { codigo: "JON", numero: 2 },
    portada: `${IMG}/jonas-portada.jpg`,
    posicionPortada: "35% 12%",
    publica: "2027-01-26",
    gratis: false,
    motivo: "pez",
    secciones: [
      {
        titulo: "Huir en dirección contraria",
        bloques: [
          {
            tipo: "parrafo",
            texto:
              "Dios le pidió a Jonás que fuera a Nínive, una ciudad grande y muy mala, a advertirles que cambiaran. Pero Jonás no quiso. Y no solo dijo que no: se fue al puerto y se subió a un barco que iba justo al lado contrario.",
          },
          {
            tipo: "cita",
            texto:
              "Y Jonás se levantó para huir de la presencia de Jehová a Tarsis […] y halló un navío que partía para Tarsis; y pagando su pasaje entró en él.",
            ref: "Jonás 1:3",
          },
        ],
      },
      {
        titulo: "La tormenta",
        bloques: [
          { tipo: "imagen", src: `${IMG}/jonas-tormenta.jpg`, alt: "Un barco antiguo en medio de una tormenta, con un rayo de luz entre las nubes" },
          {
            tipo: "parrafo",
            texto:
              "En alta mar se levantó una tormenta tan fuerte que el barco parecía romperse. Los marineros gritaban de miedo. Y Jonás… dormía en el fondo del barco.",
          },
          {
            tipo: "cita",
            texto: "Mas Jehová hizo levantar un gran viento en la mar, e hízose una tan gran tempestad en la mar, que pensóse se rompería la nave.",
            ref: "Jonás 1:4",
          },
          {
            tipo: "parrafo",
            texto:
              "Cuando lo despertaron, Jonás reconoció que la tormenta era por él, porque estaba huyendo de Dios. Les pidió que lo echaran al mar. Y apenas lo hicieron, el mar se calmó.",
          },
          { tipo: "cita", texto: "Y tomaron a Jonás, y echáronlo a la mar; y la mar se quietó de su furia.", ref: "Jonás 1:15" },
        ],
      },
      {
        titulo: "Desde el vientre del pez",
        bloques: [
          { tipo: "imagen", src: `${IMG}/jonas-pez.jpg`, alt: "Un gran pez nada en el mar profundo mientras una luz dorada envuelve a Jonás orando" },
          { tipo: "parrafo", texto: "Pero Dios no lo dejó hundirse. Mandó un gran pez que se lo tragó." },
          {
            tipo: "cita",
            texto: "Mas Jehová había prevenido un gran pez que tragase a Jonás: y estuvo Jonás en el vientre del pez tres días y tres noches.",
            ref: "Jonás 2:1",
          },
          {
            tipo: "parrafo",
            texto: "Ahí, en la oscuridad, en el lugar más bajo de su vida, Jonás hizo lo que no había hecho en todo el viaje: oró.",
          },
          {
            tipo: "cita",
            texto: "Cuando mi alma desfallecía en mí, acordéme de Jehová; y mi oración entró hasta ti en tu santo templo.",
            ref: "Jonás 2:8",
            clave: true,
          },
          { tipo: "parrafo", texto: "Y Dios le mandó al pez que lo dejara en tierra firme." },
        ],
      },
      {
        titulo: "Una segunda vez",
        bloques: [
          { tipo: "imagen", src: `${IMG}/jonas-playa.jpg`, alt: "Jonás, de rodillas en la playa al amanecer, recibe la luz del sol con una sonrisa serena" },
          { tipo: "parrafo", texto: "Jonás estaba de nuevo en la playa, empapado, vivo. Y entonces la Biblia dice algo hermoso:" },
          { tipo: "cita", texto: "Y fué palabra de Jehová segunda vez a Jonás.", ref: "Jonás 3:1", clave: true },
          {
            tipo: "parrafo",
            texto:
              "Dios no lo descartó. Le volvió a hablar. Esta vez Jonás fue a Nínive, y la ciudad entera escuchó, cambió su camino, y Dios tuvo misericordia de ellos.",
          },
          { tipo: "cita", texto: "Y vió Dios lo que hicieron, que se convirtieron de su mal camino.", ref: "Jonás 3:10" },
        ],
      },
    ],
    hoy: [
      "Quizá te alejaste de Dios. No de golpe: poco a poco. Dejaste de orar, de leer, de ir. O quizá le dijiste que no a algo que te pedía, y te fuiste en dirección contraria.",
      "Jonás huyó todo lo que pudo, y aun así [b]Dios lo fue a buscar al fondo del mar[/b]. No para castigarlo, sino para darle otra oportunidad. Le habló «segunda vez».",
      "No importa cuánto te hayas alejado. Dios no se cansa de buscarte. Y si estás leyendo esto hoy, ya diste el primer paso de vuelta.",
    ],
    versiculoHoy: { texto: "Porque sabía yo que tú eres Dios clemente y piadoso, tardo a enojarte, y de grande misericordia.", ref: "Jonás 4:2" },
    oracion:
      "Señor, me alejé de ti. A veces por cansancio, a veces porque no quise escucharte. Gracias porque no te cansaste de buscarme. Aquí estoy otra vez. Háblame una segunda vez, y esta vez quiero escucharte. Amén.",
  },
  {
    id: "ana",
    audio: { src: "/audio/historias/ana.mp3", duracion: 271 },
    titulo: "Ana",
    para: "Para cuando le pides algo a Dios con lágrimas",
    minutos: 5,
    pasaje: "1 Samuel 1 – 2",
    lectura: "1 Samuel 1",
    capitulo: { codigo: "1SA", numero: 1 },
    portada: `${IMG}/ana-portada.jpg`,
    posicionPortada: "35% 10%",
    publica: "2027-02-02",
    gratis: false,
    motivo: "manos",
    secciones: [
      {
        titulo: "Lo que más deseaba",
        bloques: [
          {
            tipo: "parrafo",
            texto:
              "Ana estaba casada con Elcana, un hombre que la amaba mucho. Pero Ana no podía tener hijos. Y en ese tiempo, eso era un dolor muy grande.",
          },
          { tipo: "cita", texto: "Y Peninna tenía hijos, mas Anna no los tenía.", ref: "1 Samuel 1:2" },
        ],
      },
      {
        titulo: "Una herida que alguien apretaba",
        bloques: [
          {
            tipo: "parrafo",
            texto:
              "Para colmo, Penina, la otra esposa de Elcana, se burlaba de ella. Año tras año, cuando la familia subía a adorar a Dios, Penina le recordaba lo que no tenía.",
          },
          { tipo: "cita", texto: "Por lo cual ella lloraba, y no comía.", ref: "1 Samuel 1:7" },
          {
            tipo: "parrafo",
            texto:
              "Su esposo la consolaba como podía: «Ana, ¿por qué lloras? ¿No te soy yo mejor que diez hijos?». La amaba, pero no entendía del todo su dolor.",
          },
        ],
      },
      {
        titulo: "Derramó su alma",
        bloques: [
          { tipo: "imagen", src: `${IMG}/ana-oracion.jpg`, alt: "Ana ora de rodillas y llorando en el templo mientras el sacerdote Elí la observa" },
          {
            tipo: "parrafo",
            texto: "Un día, Ana se levantó de la mesa y fue al templo. No preparó palabras bonitas. Se arrodilló y le abrió el corazón a Dios.",
          },
          { tipo: "cita", texto: "Ella con amargura de alma oró a Jehová, y lloró abundantemente.", ref: "1 Samuel 1:10" },
          {
            tipo: "parrafo",
            texto: "Oraba tan en silencio, moviendo solo los labios, que el sacerdote Elí pensó que estaba borracha. Y Ana le respondió:",
          },
          { tipo: "cita", texto: "He derramado mi alma delante de Jehová.", ref: "1 Samuel 1:15", clave: true },
        ],
      },
      {
        titulo: "Se fue en paz",
        bloques: [
          { tipo: "imagen", src: `${IMG}/ana-paz.jpg`, alt: "Ana baja tranquila los escalones del templo al atardecer" },
          {
            tipo: "parrafo",
            texto:
              "Elí la bendijo: «Ve en paz, y el Dios de Israel te otorgue la petición que le has hecho». Y algo cambió en Ana antes de que cambiara su situación.",
          },
          { tipo: "cita", texto: "Y fuése la mujer su camino, y comió, y no estuvo más triste.", ref: "1 Samuel 1:18" },
          { tipo: "parrafo", texto: "Todavía no tenía la respuesta. Pero ya había dejado su carga en las manos de Dios." },
        ],
      },
      {
        titulo: "«Por este niño oraba»",
        bloques: [
          { tipo: "imagen", src: `${IMG}/ana-samuel.jpg`, alt: "Ana abraza a su hijo Samuel en el templo" },
          {
            tipo: "parrafo",
            texto: "Con el tiempo, Ana tuvo un hijo. Lo llamó Samuel, que quiere decir «se lo pedí a Dios». Años después lo llevó al templo y dijo:",
          },
          { tipo: "cita", texto: "Por este niño oraba, y Jehová me dió lo que le pedí.", ref: "1 Samuel 1:27", clave: true },
          { tipo: "parrafo", texto: "Ese niño llegó a ser uno de los grandes profetas de Israel." },
        ],
      },
    ],
    hoy: [
      "Quizá tienes un deseo que te duele: un hijo, una sanidad, alguien que vuelva a casa, una puerta que no se abre. Y quizá a tu alrededor alguien te lo recuerda sin piedad, o te dice que ya no llores.",
      "Ana no fingió estar bien delante de Dios. Lloró, le habló con el corazón abierto, y [b]se levantó en paz antes de ver la respuesta[/b]. No porque supiera cómo terminaría, sino porque ya lo había dejado en las mejores manos.",
      "Hoy puedes hacer lo mismo: derramar tu alma, sin palabras bonitas. Dios escucha también las oraciones que solo se mueven en los labios.",
    ],
    versiculoHoy: { texto: "No hay santo como Jehová […] y no hay refugio como el Dios nuestro.", ref: "1 Samuel 2:2" },
    oracion:
      "Señor, tú conoces lo que más deseo y cuánto me duele. Hoy no te traigo palabras bonitas: te traigo mi corazón tal como está. Recíbelo. Dame la paz de Ana, la que llega antes de la respuesta. Lo dejo en tus manos. Amén.",
  },
  {
    id: "elias",
    audio: { src: "/audio/historias/elias.mp3", duracion: 262 },
    titulo: "Elías",
    para: "Para cuando estás agotada",
    minutos: 5,
    pasaje: "1 Reyes 18 – 19",
    lectura: "1 Reyes 19",
    capitulo: { codigo: "1KI", numero: 19 },
    portada: `${IMG}/elias-portada.jpg`,
    posicionPortada: "40% 15%",
    publica: "2027-02-09",
    gratis: false,
    motivo: "llama",
    secciones: [
      {
        titulo: "Después de la gran victoria",
        bloques: [
          {
            tipo: "parrafo",
            texto:
              "Elías era un profeta valiente. En el monte Carmelo, delante de todo el pueblo, le pidió a Dios que mostrara quién era el Dios verdadero. Y Dios respondió con fuego del cielo.",
          },
          {
            tipo: "cita",
            texto: "Y viéndolo todo el pueblo, cayeron sobre sus rostros, y dijeron: ¡Jehová es el Dios! ¡Jehová es el Dios!",
            ref: "1 Reyes 18:39",
          },
          { tipo: "parrafo", texto: "Fue el día más grande de su vida. Pero al día siguiente llegó una amenaza: la reina Jezabel juró matarlo." },
        ],
      },
      {
        titulo: "«Basta ya»",
        bloques: [
          { tipo: "imagen", src: `${IMG}/elias-enebro.jpg`, alt: "Elías, agotado, sentado bajo un arbusto en el desierto al atardecer" },
          {
            tipo: "parrafo",
            texto:
              "El mismo hombre que había visto caer fuego del cielo salió corriendo. Caminó solo por el desierto un día entero, hasta que no pudo más. Se sentó bajo un arbusto y le dijo a Dios:",
          },
          { tipo: "cita", texto: "Baste ya, oh Jehová, quita mi alma; que no soy yo mejor que mis padres.", ref: "1 Reyes 19:4" },
          { tipo: "parrafo", texto: "No era falta de fe. Era agotamiento: del cuerpo, de la mente y del alma." },
        ],
      },
      {
        titulo: "«Levántate, come»",
        bloques: [
          { tipo: "imagen", src: `${IMG}/elias-angel.jpg`, alt: "Un ángel toca con ternura a Elías dormido junto a un pan sobre brasas y un vaso de agua" },
          {
            tipo: "parrafo",
            texto: "Y Dios no lo regañó. No le dio un sermón. Lo dejó dormir. Y después le mandó un ángel que lo tocó con cuidado.",
          },
          { tipo: "cita", texto: "Y he aquí luego un ángel que le tocó, y le dijo: Levántate, come.", ref: "1 Reyes 19:5" },
          {
            tipo: "parrafo",
            texto:
              "Junto a su cabeza había pan recién cocido sobre las brasas y un vaso de agua. Elías comió, bebió… y se volvió a dormir. Y el ángel volvió una segunda vez:",
          },
          { tipo: "cita", texto: "Levántate, come: porque gran camino te resta.", ref: "1 Reyes 19:7", clave: true },
        ],
      },
      {
        titulo: "El silbo apacible",
        bloques: [
          { tipo: "imagen", src: `${IMG}/elias-cueva.jpg`, alt: "Elías escucha en silencio a la entrada de una cueva en la montaña" },
          {
            tipo: "parrafo",
            texto:
              "Con esas fuerzas, Elías caminó hasta el monte de Dios y pasó la noche en una cueva. Allí Dios le habló. Primero pasó un viento que rompía las rocas, luego un terremoto, luego fuego. Pero Dios no estaba en nada de eso.",
          },
          { tipo: "cita", texto: "Y tras el fuego un silbo apacible y delicado.", ref: "1 Reyes 19:12", clave: true },
          { tipo: "parrafo", texto: "Dios le habló en un susurro. Y le dijo que no estaba solo: había miles que seguían siendo fieles como él." },
        ],
      },
    ],
    hoy: [
      "Quizá estás agotada. De cuidar a todos, de trabajar, de aguantar, de ser la fuerte. Y a veces piensas «ya no puedo más», y encima te sientes culpable por pensarlo.",
      "Mira cómo trató Dios a Elías: [b]antes de pedirle nada, lo dejó dormir y le dio de comer[/b]. Dios conoce tu cansancio, no te lo reprocha. A veces lo más espiritual que puedes hacer hoy es descansar, comer bien y dejar que Él te cuide.",
      "Y cuando estés lista, escucha. Dios no siempre habla en lo ruidoso: muchas veces habla en un susurro.",
    ],
    versiculoHoy: { texto: "Y yo haré que queden en Israel siete mil […]", ref: "1 Reyes 19:18" },
    oracion:
      "Señor, estoy cansada. Tú lo sabes. No tengo fuerzas para mucho más hoy. Cuídame como cuidaste a Elías: dame descanso, dame alimento para el cuerpo y para el alma. Y cuando me hables, ayúdame a escuchar tu voz suave. Amén.",
  },
  {
    id: "noe",
    audio: { src: "/audio/historias/noe.mp3", duracion: 277 },
    titulo: "Noé",
    para: "Para cuando te toca esperar",
    minutos: 5,
    pasaje: "Génesis 6 – 9",
    lectura: "Génesis 8",
    capitulo: { codigo: "GEN", numero: 8 },
    portada: `${IMG}/noe-portada.jpg`,
    posicionPortada: "30% 12%",
    publica: "2027-02-16",
    gratis: false,
    motivo: "arcoiris",
    secciones: [
      {
        titulo: "Un hombre que caminaba con Dios",
        bloques: [
          { tipo: "parrafo", texto: "En un tiempo en que casi nadie buscaba a Dios, había un hombre distinto: Noé." },
          { tipo: "cita", texto: "Empero Noé halló gracia en los ojos de Jehová.", ref: "Génesis 6:8" },
          {
            tipo: "parrafo",
            texto:
              "Dios le pidió algo que no tenía sentido a simple vista: construir un barco enorme, un arca, en tierra seca, porque vendría un gran diluvio.",
          },
        ],
      },
      {
        titulo: "Hizo lo que Dios le pidió",
        bloques: [
          { tipo: "imagen", src: `${IMG}/noe-arca.jpg`, alt: "Noé y sus hijos construyen el arca de madera en un valle seco" },
          {
            tipo: "parrafo",
            texto:
              "Noé no vio la lluvia antes de empezar. Pasó años cortando madera, martillando y cubriendo el arca con brea, mientras la gente seguramente lo miraba como a un loco.",
          },
          { tipo: "cita", texto: "E hízolo así Noé; hizo conforme a todo lo que Dios le mandó.", ref: "Génesis 6:22" },
          { tipo: "parrafo", texto: "Cuando llegó el momento, entró con su familia y los animales. Y fue Dios mismo quien cerró la puerta." },
          { tipo: "cita", texto: "Y Jehová le cerró la puerta.", ref: "Génesis 7:16" },
        ],
      },
      {
        titulo: "Dentro del arca",
        bloques: [
          {
            tipo: "parrafo",
            texto:
              "Llovió cuarenta días y cuarenta noches. Y después, meses de agua por todas partes. Noé no sabía cuánto iba a durar. Solo sabía que estaba dentro de lo que Dios le había mandado construir.",
          },
          {
            tipo: "cita",
            texto: "Y acordóse Dios de Noé, y de todos los animales […] que estaban con él en el arca.",
            ref: "Génesis 8:1",
            clave: true,
          },
          { tipo: "parrafo", texto: "Dios no se había olvidado de él. Ni un solo día." },
        ],
      },
      {
        titulo: "La paloma y la hoja de olivo",
        bloques: [
          { tipo: "imagen", src: `${IMG}/noe-paloma.jpg`, alt: "Noé recibe en la ventana del arca a una paloma con una rama de olivo en el pico" },
          {
            tipo: "parrafo",
            texto:
              "Un día, Noé abrió la ventana y soltó una paloma. Volvió sin nada. Esperó siete días más y la soltó otra vez. Y esa tarde, la paloma regresó con algo en el pico.",
          },
          {
            tipo: "cita",
            texto: "Y he aquí que traía una hoja de oliva tomada en su pico: y entendió Noé que las aguas se habían retirado.",
            ref: "Génesis 8:11",
          },
          { tipo: "parrafo", texto: "Todavía no podía salir. Pero ya tenía una señal: lo peor había pasado." },
        ],
      },
      {
        titulo: "El arcoíris",
        bloques: [
          { tipo: "imagen", src: `${IMG}/noe-arcoiris.jpg`, alt: "Noé y su familia dan gracias bajo un gran arcoíris, con el arca en la montaña" },
          {
            tipo: "parrafo",
            texto:
              "Cuando por fin salieron a tierra seca, lo primero que hizo Noé fue darle gracias a Dios. Y Dios le hizo una promesa, y la pintó en el cielo.",
          },
          { tipo: "cita", texto: "Mi arco pondré en las nubes, el cual será por señal de convenio entre mí y la tierra.", ref: "Génesis 9:13", clave: true },
        ],
      },
    ],
    hoy: [
      "Quizá estás esperando: una respuesta, un cambio, que pase una temporada difícil. Y no sabes cuánto falta. Los días se parecen unos a otros y parece que nada se mueve.",
      "Noé también esperó sin saber la fecha. Pero la Biblia dice algo precioso: [b]«Y acordóse Dios de Noé»[/b]. En medio de la espera, Dios no se había olvidado de él. Tampoco se ha olvidado de ti.",
      "Busca tu hoja de olivo: esas pequeñas señales de que lo peor está pasando. Y la próxima vez que veas un arcoíris, recuerda que Dios cumple lo que promete.",
    ],
    versiculoHoy: { texto: "Todavía serán todos los tiempos de la tierra […] y día y noche, no cesarán.", ref: "Génesis 8:22" },
    oracion:
      "Señor, me toca esperar y a veces me canso. No sé cuánto falta, pero sé que tú no te olvidas de mí. Dame paciencia para quedarme donde tú me pusiste, ojos para ver tus pequeñas señales y fe para creer que el sol vuelve a salir. Amén.",
  },
  {
    id: "gedeon",
    audio: { src: "/audio/historias/gedeon.mp3", duracion: 286 },
    titulo: "Gedeón",
    para: "Para cuando te sientes poca cosa",
    minutos: 5,
    pasaje: "Jueces 6 – 7",
    lectura: "Jueces 6",
    capitulo: { codigo: "JDG", numero: 6 },
    portada: `${IMG}/gedeon-portada.jpg`,
    posicionPortada: "50% 20%",
    publica: "2027-02-23",
    gratis: false,
    motivo: "antorcha",
    secciones: [
      {
        titulo: "Escondido en el lagar",
        bloques: [
          {
            tipo: "parrafo",
            texto:
              "Israel vivía con miedo. Cada año llegaban los madianitas y se llevaban sus cosechas. La gente se escondía en cuevas y montes. Gedeón también: estaba sacando el trigo a escondidas, dentro de un lagar, para que no se lo robaran.",
          },
          { tipo: "parrafo", texto: "Y justo ahí, escondido y asustado, se le apareció el ángel del Señor." },
          { tipo: "cita", texto: "Jehová es contigo, varón esforzado.", ref: "Jueces 6:12", clave: true },
        ],
      },
      {
        titulo: "«¿Yo? ¿Con qué?»",
        bloques: [
          { tipo: "parrafo", texto: "Gedeón casi no lo podía creer. ¿Valiente él? Le respondió con sinceridad:" },
          { tipo: "cita", texto: "He aquí que mi familia es pobre en Manasés, y yo el menor en la casa de mi padre.", ref: "Jueces 6:15" },
          {
            tipo: "parrafo",
            texto: "La familia más pobre. El más pequeño de la casa. Así se veía él. Pero Dios no discutió sus razones. Solo le dio una promesa:",
          },
          { tipo: "cita", texto: "Porque yo seré contigo.", ref: "Jueces 6:16" },
        ],
      },
      {
        titulo: "El vellón de lana",
        bloques: [
          { tipo: "imagen", src: `${IMG}/gedeon-vellon.jpg`, alt: "Al amanecer, Gedeón exprime el vellón empapado de rocío dentro de un cántaro" },
          {
            tipo: "parrafo",
            texto:
              "Gedeón seguía con dudas. Y le pidió a Dios una señal: dejaría un vellón de lana en el suelo durante la noche. Si amanecía mojado y la tierra seca, sabría que Dios iba con él.",
          },
          { tipo: "parrafo", texto: "Y así pasó. Pero Gedeón, todavía inseguro, pidió otra señal al revés: el vellón seco y la tierra mojada." },
          {
            tipo: "cita",
            texto: "Y aquella noche lo hizo Dios así: porque la sequedad fué sólo en el vellón, y en toda la tierra estuvo el rocío.",
            ref: "Jueces 6:40",
          },
          { tipo: "parrafo", texto: "Dios tuvo paciencia con sus miedos." },
        ],
      },
      {
        titulo: "Solo trescientos",
        bloques: [
          { tipo: "imagen", src: `${IMG}/gedeon-trescientos.jpg`, alt: "Hombres bebiendo agua del arroyo con la mano mientras Gedeón observa" },
          {
            tipo: "parrafo",
            texto:
              "Gedeón reunió un ejército grande. Pero Dios le dijo algo inesperado: «Son demasiados». Quería que todos supieran que la victoria venía de Él. Al final quedaron solo trescientos hombres.",
          },
          { tipo: "cita", texto: "Con estos trescientos hombres que lamieron el agua os salvaré.", ref: "Jueces 7:7" },
        ],
      },
      {
        titulo: "Cántaros, antorchas y trompetas",
        bloques: [
          { tipo: "imagen", src: `${IMG}/gedeon-antorchas.jpg`, alt: "De noche, Gedeón y los suyos levantan antorchas y tocan trompetas entre cántaros rotos" },
          {
            tipo: "parrafo",
            texto:
              "De noche, los trescientos rodearon el campamento enemigo. No llevaban grandes armas: solo trompetas y cántaros con antorchas encendidas adentro.",
          },
          {
            tipo: "cita",
            texto: "Y quebrando los cántaros tomaron en las manos izquierdas las teas, y en las derechas los cuernos con que tañían.",
            ref: "Jueces 7:20",
          },
          {
            tipo: "parrafo",
            texto: "La luz brilló de golpe en la oscuridad, las trompetas sonaron, y el enemigo huyó. Dios le dio la victoria al más pequeño, con lo poco que tenía.",
          },
        ],
      },
    ],
    hoy: [
      "Quizá te sientes poca cosa. Piensas que no eres suficiente: no sabes tanto, no tienes tanto, siempre fuiste «la menor», la que nadie tomaba en cuenta.",
      "Mira cómo llamó Dios a Gedeón: [b]«varón esforzado» mientras estaba escondido y con miedo[/b]. Dios no te ve como te ves tú. Te ve como lo que puedes llegar a ser de su mano.",
      "Y no necesitas tener mucho. A Gedeón le bastaron trescientos, unos cántaros y unas antorchas. Lo poco que tienes, en las manos de Dios, alcanza.",
    ],
    versiculoHoy: { texto: "Ve con esta tu fortaleza […] ¿No te envío yo?", ref: "Jueces 6:14" },
    oracion:
      "Señor, muchas veces me siento poca cosa. Me escondo, dudo, pienso que no soy suficiente. Gracias porque tú me ves distinto. Te entrego lo poco que tengo: úsalo tú. Y cuando tenga miedo, recuérdame que tú vas conmigo. Amén.",
  },
  {
    id: "samaritana",
    audio: { src: "/audio/historias/samaritana.mp3", duracion: 328 },
    titulo: "La mujer samaritana",
    para: "Para cuando cargas con tu pasado",
    minutos: 5,
    pasaje: "Juan 4",
    lectura: "Juan 4",
    capitulo: { codigo: "JHN", numero: 4 },
    portada: `${IMG}/samaritana-portada.jpg`,
    posicionPortada: "40% 8%",
    publica: "2027-03-02",
    gratis: false,
    motivo: "cantaro",
    secciones: [
      {
        titulo: "Al mediodía, sola",
        bloques: [
          {
            tipo: "parrafo",
            texto:
              "En Samaria había un pozo muy antiguo, el pozo de Jacob. Las mujeres iban a sacar agua temprano, cuando hacía fresco, y conversaban juntas.",
          },
          {
            tipo: "parrafo",
            texto:
              "Pero ella fue sola, al mediodía, con el sol más fuerte. Quizá para no cruzarse con nadie. Quizá para no escuchar comentarios sobre su vida.",
          },
          { tipo: "parrafo", texto: "Y ese día, sentado junto al pozo, había alguien esperando." },
          { tipo: "cita", texto: "Pues Jesús, cansado del camino, así se sentó a la fuente. Era como la hora de sexta.", ref: "Juan 4:6" },
        ],
      },
      {
        titulo: "«Dame de beber»",
        bloques: [
          {
            tipo: "parrafo",
            texto:
              "Jesús le habló primero. Algo que nadie esperaba: un judío no le dirigía la palabra a una samaritana, y menos un maestro a una mujer sola.",
          },
          { tipo: "cita", texto: "Vino una mujer de Samaria a sacar agua: y Jesús le dice: Dame de beber.", ref: "Juan 4:7" },
          { tipo: "parrafo", texto: "Ella se sorprendió y se lo dijo. Y Jesús le respondió con una promesa:" },
          {
            tipo: "cita",
            texto: "Si conocieses el don de Dios, y quién es el que te dice: Dame de beber: tú pedirías de él, y él te daría agua viva.",
            ref: "Juan 4:10",
          },
        ],
      },
      {
        titulo: "El agua que quita la sed",
        bloques: [
          { tipo: "imagen", src: `${IMG}/samaritana-pozo.jpg`, alt: "Jesús, sentado en el borde del pozo, conversa con la mujer samaritana que sostiene su cántaro" },
          { tipo: "parrafo", texto: "Ella miró el pozo, hondo, y su cántaro. ¿De qué agua le hablaba? Jesús le explicó:" },
          {
            tipo: "cita",
            texto: "Cualquiera que bebiere de esta agua, volverá a tener sed; mas el que bebiere del agua que yo le daré, para siempre no tendrá sed.",
            ref: "Juan 4:13-14",
            clave: true,
          },
          {
            tipo: "parrafo",
            texto: "Esa mujer llevaba años intentando llenar un vacío. Y Jesús le estaba ofreciendo algo que ningún pozo le podía dar.",
          },
        ],
      },
      {
        titulo: "Él ya lo sabía todo",
        bloques: [
          { tipo: "imagen", src: `${IMG}/samaritana-mirada.jpg`, alt: "La mujer samaritana, con los ojos húmedos y una leve sonrisa, se siente comprendida por Jesús" },
          {
            tipo: "parrafo",
            texto:
              "Entonces Jesús tocó lo que más le dolía. Le pidió que llamara a su marido. Ella dijo: «No tengo marido». Y Jesús le contó su propia historia, sin que ella se la contara.",
          },
          {
            tipo: "cita",
            texto: "Porque cinco maridos has tenido: y el que ahora tienes no es tu marido; esto has dicho con verdad.",
            ref: "Juan 4:18",
          },
          {
            tipo: "parrafo",
            texto:
              "Lo sabía todo. Y aun así, no se fue. No la humilló. No le dio la espalda. Siguió conversando con ella. Y a ella, justamente a ella, le dijo quién era Él:",
          },
          { tipo: "cita", texto: "Dícele Jesús: Yo soy, que hablo contigo.", ref: "Juan 4:26" },
        ],
      },
      {
        titulo: "Dejó su cántaro",
        bloques: [
          { tipo: "imagen", src: `${IMG}/samaritana-cantaro.jpg`, alt: "Un cántaro de barro queda junto al pozo mientras la mujer corre feliz hacia el pueblo" },
          {
            tipo: "parrafo",
            texto: "La mujer que había ido sola, escondiéndose, dejó su cántaro allí y corrió a la ciudad. Ya no le importaba lo que dijeran.",
          },
          {
            tipo: "cita",
            texto: "Venid, ved un hombre que me ha dicho todo lo que he hecho: ¿si quizás es éste el Cristo?",
            ref: "Juan 4:29",
          },
          {
            tipo: "parrafo",
            texto: "Su pasado, que antes la hacía esconderse, ahora era parte de su testimonio. Y muchos creyeron por lo que ella contó.",
          },
          { tipo: "cita", texto: "Y muchos de los Samaritanos de aquella ciudad creyeron en él por la palabra de la mujer.", ref: "Juan 4:39" },
        ],
      },
    ],
    hoy: [
      "Quizá cargas con tu pasado como ella cargaba su cántaro: decisiones que lamentas, cosas que no le cuentas a nadie, una historia que te hace bajar la mirada.",
      "Jesús fue a buscarla [b]a ella, al mediodía, sabiendo todo[/b]. No esperó a que estuviera «arreglada». La miró con verdad y con amor al mismo tiempo. Lo mismo hace contigo.",
      "Puedes dejar tu cántaro. Lo que te avergüenza no tiene la última palabra: Él sí.",
    ],
    versiculoHoy: { texto: "Yo soy, que hablo contigo.", ref: "Juan 4:26" },
    oracion:
      "Jesús, tú conoces todo lo que he hecho y aun así me buscas. Te entrego mi pasado: lo que me pesa, lo que escondo, lo que no me perdono. Dame de tu agua viva, para no tener más sed de lo que no llena. Quiero dejar mi cántaro a tus pies y caminar libre. Amén.",
  },
  {
    id: "abraham",
    audio: { src: "/audio/historias/abraham.mp3", duracion: 301 },
    titulo: "Abraham",
    para: "Para cuando Dios te pide confiar sin ver",
    minutos: 5,
    pasaje: "Génesis 12 – 21",
    lectura: "Génesis 15",
    capitulo: { codigo: "GEN", numero: 15 },
    portada: `${IMG}/abraham-portada.jpg`,
    posicionPortada: "40% 6%",
    publica: "2027-03-09",
    gratis: false,
    motivo: "estrellas",
    secciones: [
      {
        titulo: "«Vete a la tierra que te mostraré»",
        bloques: [
          {
            tipo: "parrafo",
            texto:
              "Abram tenía una vida armada: su tierra, su familia, su casa. Y un día Dios le pidió algo enorme: dejarlo todo e ir a un lugar que todavía no conocía.",
          },
          {
            tipo: "cita",
            texto: "Vete de tu tierra y de tu parentela, y de la casa de tu padre, a la tierra que te mostraré.",
            ref: "Génesis 12:1",
          },
          { tipo: "parrafo", texto: "Dios no le dio un mapa. Solo una promesa. Y Abram, con setenta y cinco años, empacó y salió." },
          { tipo: "cita", texto: "Y fuése Abram, como Jehová le dijo.", ref: "Génesis 12:4" },
          { tipo: "parrafo", texto: "Muchos siglos después, la Biblia lo resume así:" },
          { tipo: "cita", texto: "Por la fe Abraham, siendo llamado, obedeció […] y salió sin saber dónde iba.", ref: "Hebreos 11:8" },
        ],
      },
      {
        titulo: "Bajo las estrellas",
        bloques: [
          { tipo: "imagen", src: `${IMG}/abraham-estrellas.jpg`, alt: "De noche, junto a su tienda, Abraham mira un cielo inmenso lleno de estrellas" },
          {
            tipo: "parrafo",
            texto:
              "Pasaron los años y el hijo que Dios le había prometido no llegaba. Abram ya estaba cansado de esperar, y se lo dijo a Dios con honestidad: «Ando sin hijo».",
          },
          { tipo: "parrafo", texto: "Entonces Dios lo sacó afuera, de noche, y le pidió que mirara el cielo." },
          {
            tipo: "cita",
            texto: "Mira ahora a los cielos, y cuenta las estrellas, si las puedes contar. Y le dijo: Así será tu simiente.",
            ref: "Génesis 15:5",
            clave: true,
          },
          { tipo: "parrafo", texto: "Abram no veía ningún hijo. Solo veía estrellas. Y aun así, decidió creer." },
          { tipo: "cita", texto: "Y creyó a Jehová, y contóselo por justicia.", ref: "Génesis 15:6" },
        ],
      },
      {
        titulo: "¿Hay algo difícil para Dios?",
        bloques: [
          { tipo: "imagen", src: `${IMG}/abraham-tienda.jpg`, alt: "Sara, en la entrada de la tienda, contiene una risa de sorpresa mientras Abraham descansa bajo una encina" },
          {
            tipo: "parrafo",
            texto:
              "Siguieron pasando los años. Abraham llegó a los cien, y Sara a los noventa. Ya era humanamente imposible. Cuando escuchó que tendría un hijo, Sara se rió por dentro, sin poder creerlo.",
          },
          { tipo: "cita", texto: "Rióse, pues, Sara entre sí, diciendo: ¿Después que he envejecido tendré deleite?", ref: "Génesis 18:12" },
          { tipo: "parrafo", texto: "Y Dios respondió con una pregunta que sigue sonando hoy:" },
          { tipo: "cita", texto: "¿Hay para Dios alguna cosa difícil?", ref: "Génesis 18:14" },
        ],
      },
      {
        titulo: "Dios la hizo reír",
        bloques: [
          { tipo: "imagen", src: `${IMG}/abraham-isaac.jpg`, alt: "Sara ríe de alegría con el bebé Isaac en brazos mientras Abraham los abraza" },
          { tipo: "parrafo", texto: "Y Dios cumplió. Justo cuando había dicho." },
          {
            tipo: "cita",
            texto: "Y concibió y parió Sara a Abraham un hijo en su vejez, en el tiempo que Dios le había dicho.",
            ref: "Génesis 21:2",
          },
          {
            tipo: "parrafo",
            texto: "Le pusieron por nombre Isaac, que significa «risa». La risa de incredulidad se convirtió en risa de alegría.",
          },
          {
            tipo: "cita",
            texto: "Entonces dijo Sara: Dios me ha hecho reir, y cualquiera que lo oyere, se reirá conmigo.",
            ref: "Génesis 21:6",
          },
        ],
      },
    ],
    hoy: [
      "Quizá Dios te está pidiendo dar un paso sin ver el camino completo: un cambio, soltar algo, empezar de nuevo. O quizá llevas años esperando una promesa y ya te cuesta creer.",
      "Abraham no tenía pruebas, [b]solo tenía estrellas y la palabra de Dios[/b]. Y eso le bastó para seguir caminando. No tienes que ver todo el camino: solo el siguiente paso, de la mano de Él.",
      "Y si alguna vez te ríes por dentro pensando «esto ya es imposible», recuerda la pregunta de Dios: ¿hay algo difícil para Él?",
    ],
    versiculoHoy: { texto: "No temas, Abram; yo soy tu escudo.", ref: "Génesis 15:1" },
    oracion:
      "Señor, me cuesta confiar cuando no veo el camino. Quiero tener todo claro antes de dar un paso. Enséñame a creer como Abraham, aunque solo vea estrellas. Toma mis esperas y mis dudas, y cuando piense que algo es imposible, recuérdame que para ti no hay nada difícil. Amén.",
  },
];

/** Las que vienen (aún sin texto): se muestran como "Próximamente" con su fecha. */
export type Motivo = "suenos" | "mar" | "trigo" | "corona" | "escudo" | "pez" | "manos" | "llama" | "arcoiris" | "antorcha" | "cantaro" | "estrellas";
export const PROXIMAS: { titulo: string; para: string; publica: string; motivo?: Motivo }[] = [
];

/** La que sigue a "desde" por fecha (escrita o anunciada). Si ya se publicó, trae su id para abrirla. */
export function proximaHistoria(desde: string): { titulo: string; para: string; publica: string; id?: string } | undefined {
  const todas = [...HISTORIAS.map((h) => ({ titulo: h.titulo, para: h.para, publica: h.publica, id: h.id })), ...PROXIMAS];
  return todas.filter((x) => x.publica > desde).sort((a, b) => a.publica.localeCompare(b.publica))[0];
}

export const buscarHistoria = (id: string) => HISTORIAS.find((h) => h.id === id);

/** Fecha corta en español: "22 dic". */
export function fechaCorta(iso: string) {
  const [a, m, d] = iso.split("-").map(Number);
  return new Date(a, m - 1, d).toLocaleDateString("es", { day: "numeric", month: "short" }).replace(".", "");
}

// Dónde quedó leyendo (0-1): para la tarjeta "Seguir leyendo" y el botón del lector.
const CLAVE_POS = "yosoy:historia-pos";
export function leerAvances(): Record<string, number> {
  try {
    const v = JSON.parse(localStorage.getItem(CLAVE_POS) ?? "{}");
    return v && typeof v === "object" ? (v as Record<string, number>) : {};
  } catch {
    return {};
  }
}
export function guardarAvance(id: string, fraccion: number) {
  try {
    localStorage.setItem(CLAVE_POS, JSON.stringify({ ...leerAvances(), [id]: Math.round(fraccion * 100) / 100 }));
  } catch {
    // Sin espacio: solo se pierde el "seguir leyendo".
  }
}

// Historias terminadas: viven en el celular (como la última lectura).
const CLAVE = "yosoy:historias";
export function leerHistoriasLeidas(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(CLAVE) ?? "[]");
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}
export function marcarHistoriaLeida(id: string) {
  const actuales = leerHistoriasLeidas();
  if (actuales.includes(id)) return;
  try {
    localStorage.setItem(CLAVE, JSON.stringify([...actuales, id]));
    window.dispatchEvent(new Event("yosoy:lectura"));
  } catch {
    // Sin espacio o en modo privado: la historia se leyó igual, solo no queda la marca.
  }
}
