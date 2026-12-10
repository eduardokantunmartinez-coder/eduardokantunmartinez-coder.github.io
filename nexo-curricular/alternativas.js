/* Alternativas por actividad del libro (reglas fijas, sin inteligencia artificial).
   Cada consigna numerada de los libros se clasifica por palabras clave en un tipo de actividad.
   Para cada tipo y cada situación previsible del aula hay una alternativa que conserva
   el propósito de la consigna original. Las situaciones son condiciones comunes y previsibles
   en las aulas de primaria. */
window.ALTERNATIVAS = {
  // [id, nombre, descripción, categoría]. Sin diagnósticos médicos: describen situaciones observables del aula.
  categorias: [
    ['apr', 'Aprendizaje y desarrollo', 'Lectura, escritura, razonamiento matemático y diferentes ritmos de aprendizaje'],
    ['inc', 'Inclusión y accesibilidad', 'Barreras de comunicación, accesibilidad y apoyos educativos'],
    ['org', 'Organización escolar', 'Tiempo efectivo, asistencia, continuidad y actividades institucionales'],
    ['rec', 'Recursos e infraestructura', 'Materiales, conectividad, equipo y espacios'],
    ['com', 'Convivencia y comunidad', 'Participación familiar, relaciones interpersonales y contexto comunitario']
  ],
  situaciones: [
    ['lect', 'Dificultades en comprensión lectora y producción escrita', 'Requieren fortalecer la comprensión de textos, la expresión de ideas y la escritura', 'apr'],
    ['calc', 'Dificultades para resolver problemas matemáticos', 'Se requiere fortalecer el razonamiento, la interpretación de situaciones y la aplicación de procedimientos', 'apr'],
    ['niv', 'Diferentes niveles y ritmos de aprendizaje', 'En el grupo conviven niveles de logro y ritmos de trabajo muy distintos', 'apr'],
    ['socio', 'Necesidades de acompañamiento socioemocional', 'Se requiere fortalecer la autorregulación, la atención y la interacción entre compañeros', 'apr'],
    ['lng', 'Diversidad lingüística en el grupo', 'Estudiantes que hablan una lengua indígena o tienen el español como segunda lengua', 'inc'],
    ['acc', 'Necesidades de accesibilidad y comunicación', 'Se requieren apoyos visuales, auditivos, motrices o recursos alternativos de comunicación', 'inc'],
    ['num', 'Grupo numeroso', 'Más de 35 alumnos, o un grupo grande para el espacio del aula', 'org'],
    ['tiempo', 'Tiempo efectivo de enseñanza reducido', 'Ceremonias, actividades institucionales, comisiones u otras situaciones reducen el tiempo destinado a las clases', 'org'],
    ['aus', 'Inasistencia frecuente', 'Faltas que cortan la continuidad del proyecto', 'org'],
    ['ingr', 'Incorporación frecuente de estudiantes', 'Hay ingresos, traslados o incorporaciones tardías que afectan la continuidad del aprendizaje', 'org'],
    ['eval', 'Dificultad para registrar evidencias de todos', 'Falta tiempo para observar y registrar el avance de cada alumno', 'org'],
    ['mat', 'Material didáctico insuficiente', 'No se cuenta con suficientes materiales para desarrollar actividades individuales o colaborativas', 'rec'],
    ['tic', 'Sin internet, computadoras ni proyector', 'No hay conectividad ni equipo para recursos digitales', 'rec'],
    ['salir', 'Sin salidas fuera de la escuela o sin espacio', 'No se puede salir de la escuela o el aula y el patio son reducidos', 'rec'],
    ['fam', 'Poca participación de las familias', 'Las tareas o materiales que dependen de casa no siempre llegan', 'com'],
    ['conv', 'Conflictos de convivencia o dificultad para trabajar en equipo', 'Las relaciones entre compañeros dificultan el trabajo colaborativo', 'com']
  ],
  // Cómo cambia la planeación según la frecuencia (1 ocasional, 2 frecuente, 3 permanente).
  frecuencias: [['1', 'Ocasional'], ['2', 'Frecuente'], ['3', 'Permanente']],

  tipos: [
    ['acuerdos', 'Acuerdos asamblearios', /acuerdos asamblearios|acuerdos a los que llegaron|acuerdos de convivencia|establezcan acuerdos/],
    ['entrevista', 'Entrevista o encuesta', /entrevist|encuest|pregunten a |preguntale a|pregunta a (algun|tu|tus|su|sus|un|una|las|los|personas)|consulten a /],
    ['experimento', 'Experimento u observación', /\bexperimento|\bexperimenten|\bexperimentar\b|\bexperimentemos|hipotesis|comprueben|germin|mezcl|lupa|observen (como|que pasa|lo que sucede|durante)|registren lo que (observ|sucede|pasa)/],
    ['calculo', 'Cálculo, medición o datos', /\bsumen\b|\bresten\b|multipli|\bdividan\b|\bdivide\b|\bdivisi|calcul|grafica|fraccion|\bmidan\b|\bmide\b|\bmedid|metros|centimetros|kilogramos|litros|porcentaje|cuenten cuant|tabla de datos|frecuencia/],
    ['investigacion', 'Investigación en fuentes', /investig|consulten|consulta (en|el|la|los|las)|busquen informacion|busca informacion|indaguen|indaga |nuestros saberes|biblioteca|fuentes|internet|enciclopedia/],
    ['salida', 'Recorrido o salida', /recorran|recorrido|visiten|visita (a|la|el|un)|salgan|caminen por|alrededores de|por la colonia|por la comunidad|al mercado|al parque/],
    ['representacion', 'Juego, dramatización o movimiento', /dramati|represent(en|a) (una|un|la|el|lo)|teatro|titeres|jueguen|juego|cancion|canten|bailen|baile|mimica|corran|salten|juego de roles/],
    ['producto', 'Elaboración del producto', /elaboren|elabora |construyan|construye|disenen|disena |preparen|armen|decoren|recorten|peguen|pinten|cartel|maqueta|mural|folleto|triptico|fanzine|album|revista|periodico|collage|prototipo|manos a la obra/],
    ['presentacion', 'Presentación o difusión', /presenten|expongan|expon |difundan|difund|inviten|invita a|feria|exposicion|muestra de|socialic|den a conocer|campana|compartan (con|sus|su|los|las|lo)/],
    ['lectura', 'Lectura', /\blean\b|\blee\b|leer|lectura|en voz alta|cuento|poema|relato|noticia/],
    ['escritura', 'Escritura o registro', /escriban|escribe|redacten|redacta|anoten|anota |registren|registra |cuaderno|carta|resumen|ficha|lista de|borrador|organizador|tabla|esquema|cuadro/],
    ['dialogo', 'Diálogo en comunidad', /.*/]
  ],
  // alt[tipo][situacion]
  alt: {
    dialogo: {
      num: 'Usar «pienso, me junto, comparto»: un minuto solos, dos en pareja, y solo tres o cuatro parejas comparten con el grupo.',
      lect: 'Leer en voz alta las preguntas, escribirlas en el pizarrón con un dibujo clave y aceptar respuestas orales.',
      niv: 'Dar dos versiones de las preguntas: una cerrada (sí o no, elegir entre dos) y otra abierta (por qué, qué harías).',
      tiempo: 'Elegir solo la pregunta central de la consigna y dejar las demás como tarea oral para casa o para el inicio de la siguiente sesión.',
      conv: 'Usar un objeto de la palabra y turnos con tiempo fijo; un alumno modera y otro anota las ideas.',
      aus: 'Escribir en un cartel las conclusiones del diálogo para que quien faltó las lea al regresar.',
      eval: 'Registrar con una marca en la lista quién participó y una frase clave de tres o cuatro alumnos por sesión, rotando.',
      socio: 'Abrir con una ronda breve de cómo llegamos (una palabra o un gesto) y usar turnos con un objeto de la palabra; el docente modera y valida cada participación.',
      lng: 'Permitir que cada quien exprese su idea en su lengua y que un compañero o el docente la ponga en español en el pizarrón; anotar palabras clave en ambas lenguas.',
      acc: 'Escribir las preguntas en el pizarrón con apoyos visuales y aceptar respuestas con señas, tarjetas de sí o no, dibujos o señalando.',
      ingr: 'Asignar a quien llega un compañero guía que le cuente en dos minutos de qué trata el proyecto antes del diálogo.'
    },
    lectura: {
      num: 'Lectura en voz alta del docente para todos y luego lectura en parejas de un solo párrafo cada una.',
      lect: 'El docente lee primero; los alumnos siguen con el dedo y releen una frase. Usar lectura en eco o coral.',
      niv: 'Asignar fragmentos de distinta extensión: los lectores fluidos leen el texto completo y los demás un párrafo con imágenes.',
      mat: 'Si no hay libros para todos, copiar el texto en papel bond o leerlo en voz alta; trabajar con un libro por equipo.',
      tic: 'Sustituir videos o páginas web por la lectura del texto del libro o de un libro del aula.',
      tiempo: 'Leer solo la parte que responde a la pregunta del proyecto y resumir el resto oralmente.',
      fam: 'Mandar la lectura a casa con una sola pregunta; quien no la lea en casa la lee en los primeros minutos de la clase.',
      aus: 'Dejar el texto en la carpeta del proyecto con las ideas principales subrayadas.',
      eval: 'Pedir una sola evidencia: una oración o un dibujo con la idea principal del texto.',
      socio: 'Leer en pequeños bloques con pausas para comentar; ofrecer leer en pareja con un compañero de confianza en lugar de frente al grupo.',
      lng: 'Leer primero en voz alta con apoyo de imágenes; explicar las palabras clave con ejemplos y, si es posible, en la lengua de los alumnos.',
      acc: 'Ampliar el texto o leerlo en voz alta; marcar las ideas clave con colores y dar más tiempo para la lectura.',
      ingr: 'Dar a quien se incorpora un resumen de tres ideas del proyecto y que lea solo el fragmento de la sesión.'
    },
    escritura: {
      num: 'Escritura en parejas: uno dicta y otro escribe; después intercambian papeles. Revisar solo cinco textos por sesión.',
      lect: 'Ofrecer inicios de oración, banco de palabras en el pizarrón o permitir dibujo con etiquetas; el docente o un compañero toma dictado.',
      niv: 'Dar tres niveles: completar una frase, escribir una oración o escribir un párrafo, para la misma consigna.',
      mat: 'Usar hojas de reúso, el cuaderno o el pizarrón por turnos en lugar de hojas nuevas o cartulinas.',
      tiempo: 'Pedir solo el borrador; pasar en limpio queda para el cierre del proyecto.',
      conv: 'Asignar roles en el equipo: quien escribe, quien revisa la ortografía, quien lee en voz alta.',
      aus: 'Que quien faltó copie el registro de un compañero y agregue una idea propia.',
      eval: 'Usar una lista de cotejo de tres puntos (idea clara, orden, revisión) y marcar mientras se recorre el aula.',
      socio: 'Dividir la escritura en pasos cortos y visibles en el pizarrón; reconocer cada paso terminado.',
      lng: 'Aceptar textos bilingües o con dibujos; dar un banco de palabras en español con imagen.',
      acc: 'Aceptar la respuesta oral, con dibujos, por dictado al docente o a un compañero, o con letras móviles.',
      ingr: 'Pedir a quien se incorpora una sola oración o dibujo sobre lo que ya conoce del tema.'
    },
    investigacion: {
      num: 'Repartir la investigación: cada equipo busca una sola pregunta y la comparte con los demás.',
      lect: 'Formar parejas mixtas: un lector fluido lee y el otro dibuja o dicta lo que entendió.',
      niv: 'Dar una fuente ya seleccionada con las respuestas marcadas a quienes lo necesiten; los demás buscan solos.',
      mat: 'Usar el libro Nuestros saberes, los libros del aula y los saberes de la comunidad en lugar de materiales comprados.',
      tic: 'Sin internet: consultar Nuestros saberes, los libros del aula, o preguntar a una persona que sepa del tema.',
      tiempo: 'El docente lleva la información ya impresa o la lee en voz alta, y los alumnos solo la organizan.',
      fam: 'Hacer la investigación en el aula con los libros disponibles, en vez de dejarla de tarea.',
      salir: 'Investigar con fuentes dentro de la escuela: libros, personal de la escuela u otros grupos.',
      eval: 'Pedir una ficha sencilla por equipo: pregunta, respuesta y de dónde la sacaron.',
      socio: 'Investigar en parejas con roles claros y una sola pregunta a la vez.',
      lng: 'Usar fuentes con imágenes y pedir que expliquen lo encontrado en su lengua y luego en español con ayuda.',
      acc: 'Dar la fuente ya seleccionada en formato ampliado o leída en voz alta; registrar con dibujos o en tabla de marcas.',
      ingr: 'Integrar a quien llega en un equipo que ya tenga avance; su tarea es completar una sola pregunta.'
    },
    entrevista: {
      num: 'Una entrevista por equipo, no por alumno; el grupo junta todas las respuestas en una tabla.',
      lect: 'Preparar las preguntas en el pizarrón y registrar respuestas con dibujos, marcas o por dictado.',
      niv: 'Dar las preguntas ya escritas a quien lo necesite; los demás formulan las suyas.',
      tiempo: 'Reducir a tres preguntas y hacer la entrevista a una sola persona invitada frente a todo el grupo.',
      fam: 'Si la familia no puede, entrevistar a personal de la escuela, a alumnos de otros grados o a una persona invitada al aula.',
      salir: 'Invitar a la persona a la escuela o entrevistar a alguien de la propia escuela.',
      aus: 'Compartir la tabla de respuestas del grupo para que todos tengan los datos.',
      eval: 'Revisar que cada equipo tenga sus preguntas y al menos tres respuestas anotadas.',
      socio: 'Ensayar la entrevista en parejas antes de hacerla y permitir que alguien tímido sea quien anota.',
      lng: 'Hacer la entrevista en la lengua de la persona entrevistada y traducir juntos las respuestas.',
      acc: 'Usar preguntas escritas o con imágenes y registrar respuestas por grabación, dibujo o dictado.'
    },
    experimento: {
      num: 'Hacer una demostración frente al grupo y que los equipos solo registren y expliquen lo que observan.',
      lect: 'Registrar con dibujos en una tabla de antes, durante y después.',
      niv: 'Dar una hoja de registro con preguntas guiadas a quien lo necesite; los demás formulan su hipótesis por escrito.',
      mat: 'Usar materiales de reúso o del entorno (botellas, tierra, agua, hojas); hacer un solo montaje para el grupo.',
      tic: 'Sustituir videos del experimento por la demostración en vivo o por las imágenes del libro.',
      tiempo: 'Preparar el montaje antes de la clase y dedicar la sesión a observar y explicar.',
      salir: 'Hacer el experimento en el salón o en el patio de la escuela.',
      conv: 'Asignar roles fijos: quien manipula, quien mide, quien registra y quien cuida el orden.',
      eval: 'Pedir la conclusión en una frase: «Pensábamos que… y observamos que…».',
      socio: 'Dar instrucciones de un paso a la vez y acordar señales para pausar o pedir ayuda.',
      lng: 'Mostrar cada paso con el material antes de decirlo; nombrar los objetos en ambas lenguas.',
      acc: 'Organizar el material al alcance de todos y asignar roles según lo que cada quien puede hacer.'
    },
    calculo: {
      num: 'Resolver un ejemplo en el pizarrón con todos y luego trabajar en parejas con los demás ejercicios.',
      calc: 'Usar material concreto (fichas, semillas, palitos) y números más pequeños para el mismo problema.',
      niv: 'Dar el mismo problema con tres niveles de dificultad en los números; todos explican cómo lo resolvieron.',
      mat: 'Usar semillas, tapas o piedras como material de conteo, y cuerdas o pasos como unidad de medida.',
      lect: 'Leer el problema en voz alta y representarlo con objetos antes de escribir la operación.',
      tiempo: 'Resolver uno de los problemas en grupo y dejar uno como reto para el inicio de la siguiente sesión.',
      eval: 'Revisar solo el procedimiento de un problema por alumno, con una marca de logrado o por reforzar.',
      socio: 'Resolver en parejas con un problema a la vez y reconocer los avances, no solo el resultado.',
      lng: 'Representar el problema con objetos y dibujos antes de leerlo; explicar las palabras del enunciado.',
      acc: 'Usar material concreto grande, tablas preparadas o calculadora según la necesidad.',
      ingr: 'Dar a quien se incorpora un problema de entrada para ubicar qué sabe y continuar desde ahí.'
    },
    producto: {
      num: 'Hacer un producto por equipo en vez de uno por alumno, con tareas repartidas.',
      niv: 'Repartir tareas por fortalezas: unos dibujan, otros escriben, otros organizan; todos explican su parte.',
      mat: 'Usar materiales de reúso (cajas, periódico, cartón) o hacerlo en el cuaderno o el pizarrón en lugar de comprar cartulinas.',
      tic: 'Hacer el producto en papel si no hay computadora o impresora.',
      tiempo: 'Simplificar el producto (un cartel en lugar de una maqueta) y avanzar por partes en varias sesiones.',
      fam: 'Hacer el producto en el aula con materiales del salón, sin depender de lo que llegue de casa.',
      conv: 'Usar un planificador de tareas visible con responsable y fecha.',
      aus: 'Guardar los avances del equipo en una caja o carpeta del proyecto en el aula.',
      eval: 'Evaluar lo aprendido y no solo el acabado: pedir que cada alumno explique qué aprendió al hacerlo.',
      socio: 'Repartir tareas en el equipo con responsables visibles y momentos de revisión breve.',
      lng: 'Hacer el producto bilingüe o con imágenes y palabras clave en ambas lenguas.',
      acc: 'Ofrecer distintas formas de participar en el producto (dibujar, recortar, dictar, organizar).',
      ingr: 'Integrar a quien llega con una tarea concreta en el producto del equipo.'
    },
    presentacion: {
      num: 'Galería: los productos se exhiben y los equipos rotan; cada uno presenta solo a dos equipos.',
      lect: 'Presentar de forma oral o con dibujos, sin necesidad de leer un texto largo.',
      niv: 'Permitir distintas formas de presentar: oral, cartel, dramatización o explicación en pareja.',
      tiempo: 'Presentar un equipo por sesión al inicio de la clase, en lugar de todos el mismo día.',
      fam: 'Presentar ante otro grupo o el personal de la escuela si las familias no pueden asistir; mandar un mensaje o una nota a casa.',
      salir: 'Presentar dentro de la escuela: el patio, la ceremonia de los lunes u otro salón.',
      conv: 'Acordar normas para escuchar y una pregunta respetuosa por presentación.',
      eval: 'Coevaluación con tres criterios acordados y una marca por equipo.',
      socio: 'Presentar en equipo o ante un grupo pequeño; permitir apoyarse en tarjetas.',
      lng: 'Presentar en la lengua que el alumno elija con apoyo de un compañero para el español.',
      acc: 'Permitir presentar con imágenes, señas, una grabación o con apoyo de un compañero.'
    },
    salida: {
      num: 'Hacer el recorrido por equipos en distintos días, o un solo recorrido dentro de la escuela.',
      mat: 'Recorrido a pie y registro en el cuaderno; no requiere materiales especiales.',
      tiempo: 'Reducir el recorrido al entorno inmediato de la escuela o a la entrada y el patio.',
      fam: 'Dejar el recorrido como actividad opcional con la familia y hacer en clase uno con fotografías o un croquis del libro.',
      salir: 'Sustituir la salida por un croquis de memoria, las imágenes del libro o un recorrido por la escuela.',
      conv: 'Formar parejas responsables y acordar reglas de seguridad antes de salir.',
      eval: 'Pedir un croquis o una lista de tres observaciones del recorrido.',
      socio: 'Anticipar el recorrido con un croquis y acordar señales y parejas antes de salir.',
      acc: 'Elegir un recorrido accesible para todos o sustituirlo por imágenes y objetos traídos al aula.'
    },
    representacion: {
      num: 'Que la mitad del grupo represente mientras la otra mitad observa y comenta; después cambian.',
      niv: 'Ofrecer papeles de distinta exigencia: narrador, personajes con texto breve o personajes sin texto.',
      mat: 'Usar objetos del salón como utilería y gestos en lugar de vestuario.',
      tiempo: 'Representar solo la escena principal en cinco minutos.',
      salir: 'Usar el salón con las bancas recorridas o el patio de la escuela.',
      conv: 'Acordar las reglas del juego antes de empezar y asignar un árbitro rotativo.',
      eval: 'Observar dos o tres conductas clave (respeta turnos, explica su papel) y marcarlas en la lista.',
      socio: 'Ofrecer papeles con distinta exposición (narrador, utilería) y acordar reglas antes de empezar.',
      lng: 'Permitir diálogos en la lengua de los alumnos o sin palabras, con gestos.',
      acc: 'Adaptar el movimiento y el espacio para que todos puedan participar.'
    },
    acuerdos: {
      num: 'Cada equipo propone un acuerdo y el grupo elige tres para el cartel.',
      lect: 'Escribir los acuerdos el docente mientras el grupo los dicta; acompañarlos con un dibujo.',
      tiempo: 'Escribir un solo acuerdo por sesión y completarlos al cierre del proyecto.',
      conv: 'Votar los acuerdos y dejarlos visibles en el salón para retomarlos.',
      aus: 'Leer los acuerdos al inicio de la siguiente sesión para quien faltó.',
      eval: 'Usar los acuerdos como criterio de autoevaluación del trabajo en comunidad.',
      socio: 'Redactar acuerdos en positivo y revisarlos al inicio de cada sesión.',
      lng: 'Escribir los acuerdos en español y en la lengua del grupo, con dibujos.',
      acc: 'Dejar los acuerdos con pictogramas a la vista de todos.'
    }
  },
  // Alternativa general por situación cuando no hay una específica para el tipo.
  general: {
    num: 'Organizar en pequeñas comunidades con roles y revisar solo una muestra de trabajos por sesión.',
    lect: 'Leer en voz alta las indicaciones y aceptar respuestas orales o con dibujos.',
    calc: 'Apoyar con material concreto y números más pequeños.',
    niv: 'Ofrecer la misma consigna en tres niveles de complejidad y aceptar productos diferenciados (oral, dibujo o texto), con opción de compañero tutor.',
    mat: 'Usar recursos reutilizables o del entorno que no impliquen gastos para las familias, o hacerlo en el cuaderno.',
    tic: 'Usar el libro, los libros del aula o la explicación del docente en lugar de recursos digitales.',
    tiempo: 'Priorizar el aprendizaje esencial: hacer solo la parte central de la consigna, que pueda concluirse en la sesión, y dejar el resto como opcional.',
    socio: 'Dar la consigna en pasos cortos, con turnos y un momento breve de calma antes de empezar.',
    lng: 'Explicar la consigna con objetos o imágenes y permitir respuestas en la lengua del alumno.',
    acc: 'Presentar la consigna por más de un medio (oral, escrito, con imágenes) y aceptar respuestas por distintos medios.',
    ingr: 'Integrar a quien se incorpora con un compañero guía y una tarea concreta de la sesión.',
    fam: 'Hacer en el aula lo que el libro deja para casa.',
    salir: 'Hacerlo dentro del salón o de la escuela.',
    conv: 'Asignar roles y acordar reglas antes de empezar.',
    aus: 'Dejar un registro del avance en la carpeta del proyecto.',
    eval: 'Registrar una evidencia breve y marcarla en la lista del grupo.'
  },
  // Evidencia de aprendizaje sugerida por tipo de actividad.
  evidencia: {
    dialogo: 'Ideas del diálogo registradas en el pizarrón o el cuaderno.',
    lectura: 'Idea principal del texto en una oración o un dibujo.',
    escritura: 'Borrador del texto revisado con lista de cotejo.',
    investigacion: 'Ficha con la pregunta, la respuesta y la fuente.',
    entrevista: 'Preguntas y respuestas anotadas en una tabla.',
    experimento: 'Registro de lo observado y conclusión en una frase.',
    calculo: 'Procedimiento y resultado de un problema.',
    producto: 'Producto con la explicación de lo aprendido al hacerlo.',
    presentacion: 'Presentación con coevaluación de tres criterios.',
    salida: 'Croquis o lista de observaciones del recorrido.',
    representacion: 'Observación de conductas clave durante la representación.',
    acuerdos: 'Acuerdos asamblearios escritos y visibles.'
  }
};
