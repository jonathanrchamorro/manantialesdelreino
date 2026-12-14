export type Book = {
  slug: string;
  title: string;
  subtitle?: string;
  year?: number;
  pages?: number;
  isbn?: string;
  cover: string;
  pdf?: string;
  epigraph?: { text: string; reference: string };
  summary: string;
  chapters: string[];
  /** Language of this edition; Spanish when omitted. */
  lang?: BookLang;
  /** For translations: slug of the original Spanish edition. */
  originalSlug?: string;
};

export type BookLang = "es" | "en" | "pt";

// Display order of the language filter and of editions on a book page.
export const LANGUAGES: { code: BookLang; label: string }[] = [
  { code: "es", label: "Español" },
  { code: "en", label: "English" },
  { code: "pt", label: "Português" },
];

export function bookLang(book: Book): BookLang {
  return book.lang ?? "es";
}

export const SITE = {
  name: "Manantiales del Reino",
};

export const AUTHOR = {
  name: "Arcadio Sierra Díaz",
  photo: "/img/arcadio-sierra-diaz.jpg",
  bio: "Colombiano; estudioso y expositor de la Palabra de Dios. Los libros que ha escrito son exegéticos con énfasis en lo histórico y lo escatológico, cuya línea editorial tiene como referente fundamental el contexto bíblico.",
  emails: ["cristiasidia@gmail.com"],
  whatsapp: {
    display: "+57 314 2568416",
    url: `https://wa.me/573142568416?text=${encodeURIComponent("Hola, le escribo desde la página Manantiales del Reino.")}`,
  },
  youtube: "https://www.youtube.com/c/ArcadioSierraDiaz",
  amazon: "https://www.amazon.com/stores/author/B00IYPT0HW/allbooks",
};

// Entry order here does not matter: BOOKS is sorted below.
const BOOK_ENTRIES: Book[] = [
  {
    slug: "el-fantasma-de-sodoma-en-la-cosmovision-revelada",
    title: "El fantasma de Sodoma en la cosmovisión revelada",
    year: 2025,
    pages: 142,
    isbn: "979-830692-210-2",
    cover: "/portadas/el-fantasma-de-sodoma-en-la-cosmovision-revelada.jpg",
    pdf: "/libros/el-fantasma-de-sodoma-en-la-cosmovision-revelada.pdf",
    summary:
      "Lo que sucedió en las antiguas ciudades de Sodoma y de Gomorra, en el fértil valle del río Jordán, fue apenas una trágica y paradigmática manifestación histórica de la profunda aberración humana, que se destaca como un espejo de lo que acontecerá en la humanidad entera en los últimos tiempos de la historia; con la angustiante realidad de que todo ese amargo final ya está en marcha. Claro, muy amargo para el mundo impío.",
    chapters: [
      "Los primordios de Sodoma",
      "Caín, ¿dónde está tu hermano?",
      "La era de los nefilim",
      "El Diluvio y las nuevas generaciones",
      "Las raíces de la nación de Dios",
      "Lot habita en la cultura mundana",
      "La intercesión de un amigo de Dios",
      "Ruina y destrucción de Sodoma",
      "Sodoma en el reino de las tinieblas",
      "El reino de los cielos, aspecto subjetivo",
      "El juicio comienza por el santuario",
      "La Sodoma de los últimos días",
      "Sodoma en el juicio final",
    ],
  },
  {
    slug: "el-inefable-y-eterno-regalo-de-dios",
    title: "El inefable y eterno regalo de Dios",
    year: 2009,
    pages: 212,
    cover: "/portadas/el-inefable-y-eterno-regalo-de-dios.jpg",
    pdf: "/libros/el-inefable-y-eterno-regalo-de-dios.pdf",
    summary:
      "La salvación de Dios es un regalo que el Señor nos concede por pura gracia; ese regalo es la vida eterna; que jamás la perdemos. Pero para poder entender muchos aspectos de la salvación, y no confundirnos, debemos conocer que la Biblia revela que nuestra salvación se produce en tres tiempos: pasado, presente y futuro, conforme nuestra constitución tripartita; espíritu, alma y cuerpo. Abre las páginas de este libro.",
    chapters: [
      "La creación y caída del hombre",
      "Conceptos implícitos en la salvación",
      "La seguridad de la salvación",
      "La salvación en tiempo pasado",
      "La salvación en tiempo presente",
      "La salvación en tiempo futuro",
      "El propósito final de la salvación",
      "La operación subjetiva de la cruz",
    ],
  },
  {
    slug: "rescatada-del-infierno",
    title: "Rescatada del infierno",
    year: 1993,
    pages: 201,
    cover: "/portadas/rescatada-del-infierno.jpg",
    pdf: "/libros/rescatada-del-infierno.pdf",
    summary:
      "Descarnada narración de una tragedia en el seno de una familia colombiana, víctima de la brutal posesión de potestades demoníacas que, por legiones subyugaron con despiadada saña a gente sencilla, esclavizándolos mediante un lento pero metódico procedimiento, hasta el punto de conducirlos a los límites mismos de la demencia. La narración se centra en especial en una niña que sufre en carne propia los horrores del averno, privándola de hacer uso de su propia voluntad, y de cuyas cadenas sólo logró ser liberada mediante la poderosa intervención de Dios y de su Hijo Jesucristo.",
    chapters: [
      "Por caminos equivocados",
      "Un mundo de tinieblas",
      "Descenso al abismo",
      "Ligaduras de muerte",
      "Torrentes de perversidad",
      "Naufragando en aguas negras",
      "Refugios vulnerables",
      "Entre la maternidad y la rehabilitación",
      "Legiones de demonios",
      "Lucha contra potestades",
      "Abriendo las puertas del averno",
      "La poderosa liberación de lo alto",
    ],
  },
  {
    slug: "la-iglesia-de-jesucristo-en-la-historia-y-en-la-profecia",
    title: "La Iglesia de Jesucristo en la historia y en la profecía",
    year: 1998,
    pages: 388,
    cover: "/portadas/la-iglesia-de-jesucristo-en-la-historia-y-en-la-profecia.jpg",
    pdf: "/libros/la-iglesia-de-jesucristo-en-la-historia-y-en-la-profecia.pdf",
    summary:
      "Esta obra aborda la historia de la Iglesia de Jesucristo desglosando versículo por versículo el contexto de las siete cartas del Apocalipsis, que constituyen los siete períodos históricos y proféticos del desarrollo de la iglesia desde su nacimiento hasta la gloriosa venida del Señor a la tierra.",
    chapters: ["Éfeso", "Esmirna", "Pérgamo", "Tiatira", "Sardis", "Filadelfia", "Laodicea"],
  },
  {
    slug: "la-renovacion-del-entendimiento",
    title: "La renovación del entendimiento",
    subtitle: "Fundamento para nuestra transformación moral",
    year: 2023,
    pages: 70,
    cover: "/portadas/la-renovacion-del-entendimiento.jpg",
    pdf: "/libros/la-renovacion-del-entendimiento.pdf",
    epigraph: {
      text: "Pero sabemos que el Hijo de Dios ha venido, y nos ha dado entendimiento para conocer al que es verdadero; y estamos en el verdadero, en su Hijo Jesucristo. Este es el verdadero Dios, y la vida eterna.",
      reference: "1 Juan 5:20",
    },
    summary:
      "En un hijo de Dios, la renovación del entendimiento se traduce en una nueva forma de pensar, de razonar; es decir, de llegar a poseer un intelecto totalmente iluminado por el Espíritu Santo. Como consecuencia, sus emociones experimentarán una rotunda transformación en la intimidad de su corazón; gozará de plena luz celestial en su conciencia, y, además, tomará decisiones correctas y sanas, conforme la voluntad de Dios.",
    chapters: [
      "La gracia",
      "La mente en la tradición del pueblo hebreo",
      "La ley de la mente",
      "Siervos de la justicia",
      "La transformación moral",
      "La humildad, transcendencia natural de la renovación de la mente",
    ],
  },
  {
    slug: "the-overcomers-and-the-millennial-kingdom",
    title: "The Overcomers and the Millennial Kingdom",
    lang: "en",
    originalSlug: "los-vencedores-y-el-reino-milenial",
    year: 2008,
    pages: 202,
    cover: "/portadas/the-overcomers-and-the-millennial-kingdom.jpg",
    pdf: "/libros/the-overcomers-and-the-millennial-kingdom.pdf",
    epigraph: {
      text: "To him that overcometh will I grant to sit with me in my throne, even as I also overcame, and am set down with my Father in his throne.",
      reference: "Revelation 3:21",
    },
    summary:
      "Behind the religious appearance that surrounds us, camouflaged under the veil of an ancestral evangelical culture, there is an unquestionable spiritual reality, a sphere from which God is confronting us and taking us out. The Word of God is inviting us so that by the Spirit of God, we know what is revealed about that spiritual reality; and whoever gets to know it and live it, will soon be converted into a winner against the superficial orientations of the religious appearance.",
    chapters: [
      "The overcomers and salvation",
      "The overcomers and the cross",
      "The overcomers and the world",
      "The overcomers and works",
      "The overcomers and justice",
      "The overcomers and the Church",
      "The overcomers and the Judgment Seat of Christ",
    ],
  },
  {
    slug: "the-depths-of-our-enigmatic-heart",
    title: "The Depths of Our Enigmatic Heart",
    lang: "en",
    originalSlug: "las-profundidades-de-nuestro-enigmatico-corazon",
    year: 2022,
    pages: 53,
    cover: "/portadas/the-depths-of-our-enigmatic-heart.jpg",
    pdf: "/libros/the-depths-of-our-enigmatic-heart.pdf",
    epigraph: {
      text: "Create in me a clean heart, O God; and renew a right spirit within me.",
      reference: "Psalms 51:10",
    },
    summary:
      "To tell the truth, our subjective heart is the neuralgic center of our character and our personality; for it is the very seat of our soul and our spirit. Being so, our heart is the seat of our mind, our feelings and our will; just as our conscience is located there, intuition and communion with God operate there.",
    chapters: ["The heart, seat of the soul", "The heart, seat of the human spirit", "Conscience and freedom"],
  },
  {
    slug: "the-inner-man",
    title: "The Inner Man",
    subtitle: "Immersion inside the human being",
    lang: "en",
    originalSlug: "el-hombre-interior",
    year: 2002,
    pages: 174,
    cover: "/portadas/the-inner-man.jpg",
    pdf: "/libros/the-inner-man.pdf",
    summary:
      "By genetic inheritance, man is a conflictive, selfish and insecure being. Since he turned away from God, man has been dragging the inability to have peace in his heart, which is, in turn, the seat and center of his soul and his spirit. So that the mind, the feelings and the human will are a true chaos; because the awareness of himself of him brings her clouded and incapacitated to illuminate the correct path of happiness. The man brought upon himself his moral disgrace, and the uncertainty of his eternal destiny. What, then, is the solution to this generational cataclysm? This work and this struggle takes place within human beings, and only there.",
    chapters: [
      "The divine Trinity and the human being",
      "The inner man and the outer man",
      "The human spirit in the inner man",
      "Death to generate life",
      "The renewal of the soul",
      "From Egypt to the Promised Land",
    ],
  },
  {
    slug: "the-infinite-flight-of-the-elect",
    title: "The Infinite Flight of the Elect",
    lang: "en",
    originalSlug: "el-vuelo-infinito-de-los-elegidos",
    year: 2022,
    pages: 130,
    cover: "/portadas/the-infinite-flight-of-the-elect.jpg",
    pdf: "/libros/the-infinite-flight-of-the-elect.pdf",
    epigraph: {
      text: "If ye were of the world, the world would love his own: but because ye are not of the world, but I have chosen you out of the world, therefore the world hateth you.",
      reference: "John 15:19",
    },
    summary:
      "God, in his infinite wisdom and power, for the pure love that characterizes his heart, of all humanity and of all history, chose in Christ those whom He pleased so that they would be holy and blameless; Of that great number of people, those who believed in the expiatory work of the Lord Jesus on the cross of Calvary would be saved. Once justified, they would go through a process of spiritual transformation; and finally their bodies would be redeemed and resurrected at the sound of the final trumpet, on the day of the Lord's second coming to earth. We are about to participate in this last event, to then enter with Christ into his millennial kingdom, and be immersed in eternal glorification with the Father.",
    chapters: [
      "The election",
      "The stages of salvation",
      "Justification",
      "Sanctification",
      "Redemption",
      "At the last trumpet",
      "The kingdom",
      "Glorification",
      "Appendix: Philadelphia and the Great Tribulation",
    ],
  },
  {
    slug: "os-vencedores-e-o-reino-milenar",
    title: "Os Vencedores e o Reino Milenar",
    lang: "pt",
    originalSlug: "los-vencedores-y-el-reino-milenial",
    year: 1999,
    pages: 247,
    cover: "/portadas/os-vencedores-e-o-reino-milenar.jpg",
    pdf: "/libros/os-vencedores-e-o-reino-milenar.pdf",
    summary:
      "Por trás da aparência religiosa que nos cerca, camuflada sob o véu de uma antiga cultura evangélica, há uma inquestionável realidade espiritual, uma esfera da qual Deus está nos confrontando e nos atraindo para fora. A Palavra de Deus nos convida, pelo Espírito de Deus, a conhecer o que é revelado sobre essa realidade espiritual; e quem vier a conhecê-la e vivê-la, logo se tornará um vencedor contra as orientações superficiais da aparência religiosa.",
    chapters: [
      "Os vencedores e a salvação",
      "Os vencedores e a cruz",
      "Os vencedores e o mundo",
      "Os vencedores e as obras",
      "Os vencedores e a justiça",
      "Os vencedores e a Igreja",
      "Os vencedores e o tribunal de Cristo",
    ],
  },
  {
    slug: "o-voo-infinito-dos-escolhidos",
    title: "O vôo infinito dos escolhidos",
    lang: "pt",
    originalSlug: "el-vuelo-infinito-de-los-elegidos",
    year: 2022,
    pages: 126,
    cover: "/portadas/o-voo-infinito-dos-escolhidos.jpg",
    pdf: "/libros/o-voo-infinito-dos-escolhidos.pdf",
    epigraph: {
      text: "Se vós fôsseis do mundo, o mundo amaria o que era seu, mas, porque não sois do mundo, antes eu vos escolhi do mundo, por isso é que o mundo vos aborrece.",
      reference: "João 15:19",
    },
    summary:
      "Deus, em Sua infinita sabedoria e poder, pelo puro amor que caracteriza o Seu coração — amor que abrange toda a humanidade e toda a história —, escolheu em Cristo aqueles a quem Lhe aprouve, a fim de que fossem santos e sem mancha; desse grande número de pessoas, seriam salvas aquelas que cressem na obra expiatória do Senhor Jesus na cruz do Calvário. Uma vez justificadas, passariam por um processo de transformação espiritual; e, finalmente, seus corpos seriam redimidos e ressuscitados ao soar da última trombeta, no dia da segunda vinda do Senhor à Terra.",
    chapters: [
      "A eleição",
      "As etapas da salvação",
      "Justificação",
      "Santificação",
      "Redenção",
      "Ressoar da última trombeta",
      "O reino",
      "A glorificação",
      "Apêndice: Filadélfia e a grande tribulação",
    ],
  },
  {
    slug: "a-morte-nao-mata",
    title: "A morte não mata",
    subtitle: "O que nos espera no final do túnel escuro da morte",
    lang: "pt",
    originalSlug: "la-muerte-no-mata",
    year: 2024,
    pages: 79,
    cover: "/portadas/a-morte-nao-mata.jpg",
    pdf: "/libros/a-morte-nao-mata.pdf",
    epigraph: {
      text: "Melhor é a boa fama do que o unguento precioso, e o dia da morte, melhor do que o dia do nascimento.",
      reference: "Eclesiastes 7:1",
    },
    summary:
      "Sério, você está com medo da morte neste momento? A ideia de ter que enfrentar o momento de deixar esta existência terrena o aterroriza? Deixa-me dizer-te algo. É normal ficar aterrorizado com a ideia da morte. Contudo, é melhor que você não tema a morte; porque, no final das contas, tem que chegar até você; e seu corpo deve se desintegrar. Por outro lado, é preferível que você opte por temê-lo ao invés de não estar preparado para enfrentá-lo, ao embarcar em uma viagem sem volta; porque inevitavelmente, na vida após a morte teremos que prestar contas de todas as nossas ações; se você acredita ou não; se você tem religião ou não.",
    chapters: [
      "Lugares além-túmulo",
      "Várias conotações da morte em seres humanos",
      "Enfrentando a morte",
      "Apêndice I: Se meu povo se humilhar",
      "Apêndice II: Como introduzir a cruz em sua vida e negar seu ego",
    ],
  },
  {
    slug: "efesios-el-misterio-de-cristo-revelado",
    title: "Efesios",
    subtitle: "El misterio de Cristo revelado",
    year: 2004,
    pages: 388,
    cover: "/portadas/efesios-el-misterio-de-cristo-revelado.jpg",
    pdf: "/libros/efesios-el-misterio-de-cristo-revelado.pdf",
    epigraph: {
      text: "…que por revelación me fue declarado el misterio… misterio que en otras generaciones no se dio a conocer a los hijos de los hombres, como ahora es revelado a sus santos apóstoles y profetas por el Espíritu.",
      reference: "Efesios 3:3-5",
    },
    summary:
      "La epístola del apóstol Pablo a los Efesios es considerada uno de los documentos más elevados que hayan sido escritos en la historia de la humanidad; y esto se debe tanto a la profundidad de su carga revelacional, así como a lo sublime de su mensaje acerca de los eternos propósitos de Dios con relación al hombre, y acerca de la naturaleza y al destino de la iglesia.",
    chapters: [
      "Introducción I: Autoría. Esbozo de un perfil paulino",
      "Introducción II: Visión panorámica y estructural",
      "El plan divino de la salvación",
      "El origen eterno de la Iglesia",
      "El origen histórico de la Iglesia",
      "Triunfo y supremacía de Cristo",
      "Cómo se produce la Iglesia",
      "Cómo se edifica la Iglesia",
      "Revelación del misterio de Cristo",
      "Fortalecimiento del hombre interior",
      "La unidad de la Iglesia",
      "La Iglesia como el nuevo hombre corporativo",
      "La Iglesia como el nuevo hombre corporativo II",
      "El andar del cristiano",
      "El misterio del matrimonio de Cristo y la Iglesia",
      "Cristo en el hogar y en el trabajo",
      "Lucha de la Iglesia contra el enemigo de Dios",
      "La panoplia de Dios",
    ],
  },
  {
    slug: "el-juicio-escatologico-de-los-hijos-de-dios",
    title: "El juicio escatológico de los hijos de Dios",
    year: 2023,
    pages: 79,
    cover: "/portadas/el-juicio-escatologico-de-los-hijos-de-dios.jpg",
    pdf: "/libros/el-juicio-escatologico-de-los-hijos-de-dios.pdf",
    epigraph: {
      text: "¡Oh almas adúlteras! ¿No sabéis que la amistad del mundo es enemistad contra Dios? Cualquiera, pues, que quiera ser amigo del mundo, se constituye enemigo de Dios.",
      reference: "Santiago 4:4",
    },
    summary:
      "Un aspecto importante del desarrollo escatológico de la salvación eterna que recibimos de Dios por gracia por medio de la fe en la obra expiatoria de Jesucristo, es el testimonio de santidad en el curso de nuestra vida en este cuerpo mortal, y nuestra obediencia a la voluntad de Dios; de todo lo cual tendremos que rendir cuentas delante del Tribunal de Cristo el día de su regreso a la tierra.",
    chapters: [
      "Los juicios establecidos por Dios",
      "Para vivir es necesario morir",
      "La auténtica identificación con Cristo",
      "Tiempo y justificación del juicio",
      "El tribunal de Cristo",
    ],
  },
  {
    slug: "los-vencedores-y-el-reino-milenial",
    title: "Los vencedores y el Reino Milenial",
    year: 1999,
    pages: 205,
    cover: "/portadas/los-vencedores-y-el-reino-milenial.jpg",
    pdf: "/libros/los-vencedores-y-el-reino-milenial.pdf",
    epigraph: {
      text: "Si alguno quiere venir en pos de mí, niéguese a sí mismo, tome su cruz cada día, y sígame.",
      reference: "Lucas 9:23",
    },
    summary:
      "Es necesario conocer que no todos los hijos de Dios son vencedores; y que la salvación es sólo la puerta para designios más altos que nos depara el Señor. Por ejemplo, sólo los vencedores entrarán a reinar con Cristo sobre las naciones en el reino milenial. Este libro te enseña detalles de ese importante tema.",
    chapters: [
      "Los vencedores y la salvación",
      "Los vencedores y la cruz",
      "Los vencedores y el mundo",
      "Los vencedores y las obras",
      "Los vencedores y la justicia",
      "Los vencedores y la Iglesia",
      "Los vencedores y el tribunal de Cristo",
    ],
  },
  {
    slug: "los-concilios-ecumenicos",
    title: "Los concilios ecuménicos",
    subtitle: "Un perfil de los concilios episcopales a través de los siglos",
    year: 2001,
    pages: 259,
    isbn: "979-870-8942074",
    cover: "/portadas/los-concilios-ecumenicos.jpg",
    pdf: "/libros/los-concilios-ecumenicos.pdf",
    summary:
      "Los estudiosos del desarrollo histórico de la Iglesia de Jesucristo, en esta obra encontrarán un resumen certero de cada uno de los concilios ecuménicos de la cristiandad, escenarios donde los jerarcas del clero debatieron y definieron los grandes dogmas fundamentales y las controversias relacionadas con Dios mismo, con la Trinidad, con Cristo y sus naturalezas, con el Espíritu Santo, con la salvación, entre otros tópicos; pero también en el seno de esas asambleas se han protocolizado divisiones, se han cocinado cismas, y nuevas grietas han surgido.",
    chapters: [
      "Concilio de Nicea",
      "Concilio de Constantinopla I",
      "Concilio de Éfeso",
      "Concilio de Calcedonia",
      "Concilio de Constantinopla II",
      "Concilio de Constantinopla III",
      "Concilio de Nicea II",
      "Concilio de Constantinopla IV",
      "Concilio Lateranense I",
      "Concilio Lateranense II",
      "Concilio Lateranense III",
      "Concilio Lateranense IV",
      "Concilio de Lyon I",
      "Concilio de Lyon II",
      "Concilio de Vienne",
      "Concilio de Constanza",
      "Concilio de Basilea-Ferrara y Florencia",
      "Concilio de Letrán V",
      "Concilio de Trento",
      "Concilio Vaticano I",
      "Concilio Vaticano II",
    ],
  },
  {
    slug: "las-doncellas-de-las-lamparas-encendidas",
    title: "Las doncellas de las lámparas encendidas",
    year: 2022,
    pages: 69,
    isbn: "978-150-2859822",
    cover: "/portadas/las-doncellas-de-las-lamparas-encendidas.jpg",
    pdf: "/libros/las-doncellas-de-las-lamparas-encendidas.pdf",
    epigraph: {
      text: "Porque os celo con celo de Dios; pues os he desposado con un solo esposo, para presentaros como una virgen pura a Cristo.",
      reference: "2 Corintios 11:2",
    },
    summary:
      "La realidad del reino de los cielos se ha hecho presente; está a las puertas; y la iglesia no está preparada para recibir al Rey, quien se acerca a pasos agigantados. Una vez frente al Señor, sentado en los estrados de su tribunal, habremos de rendirle cuentas de todos nuestros actos durante nuestro paso por esta tierra.",
    chapters: [
      "Amasando tortas para la reina del cielo",
      "El reino de los cielos ha llegado",
      "Nuestra constitución y salvación tripartita",
      "El nuevo nacimiento",
      "Preparación para las bodas del Cordero",
      "El tribunal de Cristo",
      "Las fiestas proféticas",
      "Los vencedores",
      "Las bodas del Cordero en el marco del matrimonio hebreo",
      "Disciplinas para las vírgenes insensatas",
    ],
  },
  {
    slug: "las-profundidades-de-nuestro-enigmatico-corazon",
    title: "Las profundidades de nuestro enigmático corazón",
    year: 2022,
    pages: 59,
    cover: "/portadas/las-profundidades-de-nuestro-enigmatico-corazon.jpg",
    pdf: "/libros/las-profundidades-de-nuestro-enigmatico-corazon.pdf",
    epigraph: {
      text: "Crea en mí, oh Dios, un corazón limpio, y renueva un espíritu recto dentro de mí.",
      reference: "Salmos 51:10",
    },
    summary:
      "A decir verdad, nuestro corazón subjetivo es el centro neurálgico de nuestro carácter y de nuestra personalidad; pues es la sede misma de nuestra alma y de nuestro espíritu. Siendo así, nuestro corazón es el asiento de nuestra mente, de nuestros sentimientos y de nuestra voluntad; como también allí se localiza nuestra conciencia, allí opera la intuición y la comunión con Dios.",
    chapters: [
      "El corazón, asiento del alma",
      "El corazón, sede del espíritu humano",
      "La conciencia y la libertad",
    ],
  },
  {
    slug: "el-hombre-interior",
    title: "El hombre interior",
    subtitle: "Inmersión en el interior del ser humano",
    year: 2002,
    pages: 225,
    cover: "/portadas/el-hombre-interior.jpg",
    pdf: "/libros/el-hombre-interior.pdf",
    summary:
      "Una inmersión, a la luz de la Palabra de Dios, en el hombre interior de los redimidos: la Trinidad divina y el ser humano, la diferencia entre el alma y el espíritu, las funciones del espíritu regenerado, la renovación del alma y el camino del creyente de Egipto a la Tierra Prometida.",
    chapters: [
      "La Trinidad divina y el ser humano",
      "El hombre interior y el hombre exterior",
      "El espíritu humano en el hombre interior",
      "Muerte para generar vida",
      "La renovación del alma",
      "De Egipto a la Tierra Prometida",
    ],
  },
  {
    slug: "el-nuevo-odre-de-dios",
    title: "El nuevo odre de Dios",
    year: 2009,
    pages: 153,
    cover: "/portadas/el-nuevo-odre-de-dios.jpg",
    pdf: "/libros/el-nuevo-odre-de-dios.pdf",
    summary:
      "Al hablar del nuevo odre de Dios, se concluye que hubo un antiguo odre que ya no le sirve a Dios para sus propósitos; y esto, a la vez, nos lleva a asegurar que hubo un vino en la antigüedad que ya fue reemplazado por un vino nuevo de parte del Señor.",
    chapters: [
      "Cristo, el vino nuevo; la Iglesia, el nuevo odre",
      "Edificando el odre",
      "Gerizim: Trasfondo histórico de una religión",
      "El odre viejo desechado",
      "El odre de Dios en la historia de la iglesia",
    ],
  },
  {
    slug: "el-vuelo-infinito-de-los-elegidos",
    title: "El vuelo infinito de los elegidos",
    year: 2022,
    pages: 141,
    isbn: "979-836-1825080",
    cover: "/portadas/el-vuelo-infinito-de-los-elegidos.jpg",
    pdf: "/libros/el-vuelo-infinito-de-los-elegidos.pdf",
    epigraph: {
      text: "Si fuerais del mundo, el mundo amaría lo suyo; pero porque no sois del mundo, antes yo os elegí del mundo, por eso el mundo os aborrece.",
      reference: "Juan 15:19",
    },
    summary:
      "Un recorrido por el plan redentor de Dios desde la elección hasta la glorificación: justificación, santificación, regeneración y redención, para desembocar en la apertura de los sellos, las siete trompetas y la parusía del Señor.",
    chapters: [
      "La elección",
      "Los estadios de la salvación",
      "La justificación",
      "La santificación",
      "La regeneración de los elegidos",
      "La redención",
      "La apertura de los sellos",
      "A la final trompeta",
      "El reino",
      "La glorificación",
      "Apéndice: Filadelfia y la gran tribulación",
    ],
  },
  {
    slug: "la-muerte-no-mata",
    title: "La muerte no mata",
    subtitle: "Lo que nos espera al final del oscuro túnel de la muerte",
    year: 2024,
    pages: 85,
    cover: "/portadas/la-muerte-no-mata.jpg",
    pdf: "/libros/la-muerte-no-mata.pdf",
    epigraph: {
      text: "Mejor es la buena fama que el buen ungüento; y mejor el día de la muerte que el día del nacimiento.",
      reference: "Eclesiastés 7:1",
    },
    summary:
      "¿Qué hay después de cruzar el umbral de la muerte? A la luz de la revelación bíblica, el autor expone los lugares de ultratumba —el Paraíso, el Hades, el abismo, el lago de fuego y la nueva Jerusalén— y cómo encarar la muerte con esperanza.",
    chapters: [
      "Lugares de ultratumba",
      "Diversas connotaciones de la muerte en el ser humano",
      "Encarando la muerte",
      "Apéndice I: Si se humillare mi pueblo",
      "Apéndice II: Cómo introducir la cruz en tu vida y negar tu ego",
    ],
  },
  {
    slug: "los-misterios-de-dios-revelados",
    title: "Los misterios de Dios revelados",
    subtitle: "Desafío de Dios a la humanidad en estos tiempos pre-escatológicos",
    year: 2017,
    pages: 169,
    cover: "/portadas/los-misterios-de-dios-revelados.jpg",
    pdf: "/libros/los-misterios-de-dios-revelados.pdf",
    epigraph: {
      text: "Porque no quiero, hermanos, que ignoréis este misterio…",
      reference: "Romanos 11:25",
    },
    summary:
      "Doce misterios que la Escritura revela: del reino de los cielos y el endurecimiento de Israel, a Cristo, la piedad, la fe, la iglesia, la iniquidad y la transformación del cuerpo de los santos.",
    chapters: [
      "El misterio del reino de los cielos",
      "El misterio del endurecimiento de Israel",
      "El misterio de Cristo",
      "El misterio de la piedad",
      "El misterio de la fe",
      "El misterio de la iglesia",
      "El misterio de la habitación íntima del Cristo vivo en el creyente",
      "El misterio de las siete estrellas y de los siete candeleros de oro",
      "El misterio de la mujer y de la bestia que la trae",
      "El misterio de la iniquidad",
      "El misterio de la transformación del cuerpo de los santos",
      "El misterio de la voluntad de Dios",
    ],
  },
  {
    slug: "a-la-final-trompeta",
    title: "A la final trompeta",
    subtitle: "¿Qué papel desempeña Israel en la parusía de Cristo?",
    cover: "/portadas/a-la-final-trompeta.jpg",
    summary:
      "Sin duda, Israel es el reloj profético de Dios, y a ese cronómetro de dimensiones históricas debemos estar atentos los hijos de Dios. Además del mundo, no faltan llamados exegetas y profetas que desdeñan.",
    chapters: [],
  },
];

// Display order: books ready to read first, Spanish before translations, newest to oldest;
// upcoming books last. Ties fall back to alphabetical title so the order never depends on how
// entries are typed.
const LANG_ORDER = LANGUAGES.map((l) => l.code);

export const BOOKS: Book[] = [...BOOK_ENTRIES].sort((a, b) => {
  if (Boolean(a.pdf) !== Boolean(b.pdf)) return a.pdf ? -1 : 1;
  const byLang = LANG_ORDER.indexOf(bookLang(a)) - LANG_ORDER.indexOf(bookLang(b));
  if (byLang !== 0) return byLang;
  const byYear = (b.year ?? 0) - (a.year ?? 0);
  return byYear !== 0 ? byYear : a.title.localeCompare(b.title, "es");
});

export function getBook(slug: string): Book | undefined {
  return BOOKS.find((b) => b.slug === slug);
}

export const AVAILABLE_BOOKS = BOOKS.filter((b) => b.pdf);

// Latest additions, shown in "Recién agregados" on the home page, newest first.
// Update this list whenever new books are added; it must hold exactly RECENT_COUNT slugs.
const RECENT_COUNT = 4; // the home page shows four rows; the first three books also lean in the hero
const RECENT_SLUGS = [
  "the-infinite-flight-of-the-elect",
  "o-voo-infinito-dos-escolhidos",
  "a-morte-nao-mata",
  "el-fantasma-de-sodoma-en-la-cosmovision-revelada",
];

if (RECENT_SLUGS.length !== RECENT_COUNT) {
  throw new Error(`RECENT_SLUGS must list exactly ${RECENT_COUNT} books, found ${RECENT_SLUGS.length}`);
}

export const RECENT_BOOKS: Book[] = RECENT_SLUGS.map((slug) => {
  const book = getBook(slug);
  if (!book) throw new Error(`RECENT_SLUGS lists an unknown book: ${slug}`);
  return book;
});

/** All editions of the same work (the original plus its translations), in language order. */
export function getEditions(book: Book): Book[] {
  const root = book.originalSlug ?? book.slug;
  return BOOKS.filter((b) => (b.originalSlug ?? b.slug) === root).sort(
    (a, b) => LANG_ORDER.indexOf(bookLang(a)) - LANG_ORDER.indexOf(bookLang(b)),
  );
}
