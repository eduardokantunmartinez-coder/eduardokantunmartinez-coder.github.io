/* Bancos de apoyo de la app: pautas DUA 3.0, barreras, técnicas, organizadores,
   propuestas para contenidos sin proyecto y apoyo en casa.
   Textos redactados para la app a partir de fuentes públicas (CAST 2024, Plan de Estudio 2022). */
window.RECURSOS = {
  dua: [
    { p: 'Compromiso (el porqué del aprendizaje)', pautas: [
      { id: 'c1', n: 'Acoger intereses e identidades', e: [
        ['c1a', 'Dar a elegir entre dos o tres temas, materiales o productos para la misma meta.'],
        ['c1b', 'Relacionar la actividad con saberes de las familias y la comunidad del grupo.'],
        ['c1c', 'Usar ejemplos, nombres e imágenes que reflejen la diversidad del grupo.'],
        ['c1d', 'Reducir distractores: lugar de trabajo estable y rutinas anunciadas.']] },
      { id: 'c2', n: 'Mantener el esfuerzo y la persistencia', e: [
        ['c2a', 'Dividir la tarea en pasos cortos con una meta visible para cada paso.'],
        ['c2b', 'Formar pequeñas comunidades con roles rotativos (lector, secretario, vocero).'],
        ['c2c', 'Dar retroalimentación breve y frecuente centrada en el avance.'],
        ['c2d', 'Ofrecer dos niveles de reto en la misma consigna.']] },
      { id: 'c3', n: 'Capacidad emocional', e: [
        ['c3a', 'Acordar en asamblea normas de convivencia y cómo pedir ayuda.'],
        ['c3b', 'Anticipar cambios de actividad y dar tiempo para prepararse.'],
        ['c3c', 'Usar un semáforo o termómetro de emociones al inicio y al cierre.'],
        ['c3d', 'Permitir participar primero en pareja antes de hablar ante el grupo.']] }]},
    { p: 'Representación (el qué del aprendizaje)', pautas: [
      { id: 'r1', n: 'Percepción', e: [
        ['r1a', 'Presentar la información por más de una vía: oral, escrita, imagen y objeto.'],
        ['r1b', 'Leer en voz alta las consignas y dejarlas escritas a la vista.'],
        ['r1c', 'Ampliar letra e imágenes; ubicar al alumno cerca de la fuente de información.'],
        ['r1d', 'Usar apoyos táctiles o en Lengua de Señas Mexicana cuando se requiera.']] },
      { id: 'r2', n: 'Lenguaje y símbolos', e: [
        ['r2a', 'Explicar el vocabulario nuevo con ejemplos y un glosario ilustrado del proyecto.'],
        ['r2b', 'Recuperar palabras en la lengua materna de los alumnos.'],
        ['r2c', 'Acompañar números, signos y gráficas con material concreto.'],
        ['r2d', 'Ofrecer textos con distinta extensión o complejidad sobre el mismo tema.']] },
      { id: 'r3', n: 'Construcción del conocimiento', e: [
        ['r3a', 'Activar saberes previos con preguntas detonadoras o un cuadro SQA.'],
        ['r3b', 'Usar organizadores gráficos para relacionar ideas.'],
        ['r3c', 'Resaltar las ideas clave y los patrones con color o subrayado.'],
        ['r3d', 'Cerrar cada sesión con un resumen colectivo de lo aprendido.']] }]},
    { p: 'Acción y expresión (el cómo del aprendizaje)', pautas: [
      { id: 'a1', n: 'Interacción', e: [
        ['a1a', 'Permitir responder señalando, dibujando, dictando o escribiendo.'],
        ['a1b', 'Adaptar materiales: lápices gruesos, tijeras adaptadas, atriles.'],
        ['a1c', 'Dar más tiempo para completar la tarea cuando se necesite.']] },
      { id: 'a2', n: 'Expresión y comunicación', e: [
        ['a2a', 'Aceptar distintos productos: cartel, audio, maqueta, dramatización o texto.'],
        ['a2b', 'Ofrecer modelos y ejemplos terminados antes de pedir el producto.'],
        ['a2c', 'Dar apoyos graduales (inicios de oración, plantillas) y retirarlos poco a poco.']] },
      { id: 'a3', n: 'Desarrollo de estrategias', e: [
        ['a3a', 'Usar una lista de pasos o un planificador del proyecto a la vista.'],
        ['a3b', 'Fijar metas personales cortas y revisarlas al cierre.'],
        ['a3c', 'Promover la autoevaluación con una lista de cotejo sencilla.'],
        ['a3d', 'Organizar el material y el tiempo con agenda visual o cronómetro.']] }]}
  ],
  barreras: [
    ['b1', 'Consignas y materiales presentados solo por escrito', ['r1b', 'r2d', 'a1a', 'a2c']],
    ['b2', 'Actividades largas sin pausas ni pasos visibles', ['c1d', 'c2a', 'a3d', 'c3b']],
    ['b3', 'Tiempo igual para todos, sin margen para terminar', ['a1c', 'c2a', 'a3a']],
    ['b4', 'Instrucciones y materiales solo en español', ['r2b', 'r2a', 'r1a', 'c1b']],
    ['b5', 'Información que se da solo de forma oral', ['r1d', 'r1a', 'r1b', 'c2b']],
    ['b6', 'Información que se da solo de forma visual o en letra pequeña', ['r1c', 'r1d', 'a1a']],
    ['b7', 'Espacios, mobiliario o materiales difíciles de recorrer o manipular', ['a1b', 'a1a', 'a1c']],
    ['b8', 'Tareas con un solo nivel de complejidad', ['r2d', 'c2a', 'a2b', 'a2c']],
    ['b9', 'Cambios de rutina, ruido o estímulos sin aviso previo', ['c3b', 'a3d', 'c1d', 'r1a']],
    ['b10', 'Participar frente a todo el grupo como única opción', ['c3d', 'c3c', 'c3a']],
    ['b11', 'Problemas con números sin material concreto ni apoyos visuales', ['r2c', 'r3c', 'a3a']],
    ['b12', 'Sin forma de retomar lo visto cuando hay ausencias', ['a3a', 'r3d', 'c2b']],
    ['b13', 'Retos sin opción de profundizar', ['c2d', 'c1a', 'a2a']],
    ['b14', 'Normas de convivencia poco claras o no acordadas con el grupo', ['c3a', 'c2b', 'a3b']]
  ],
  tecnicas: [["Preguntas detonadoras", "Inicio", "Formular entre 3 y 5 preguntas abiertas relacionadas con el contenido y el contexto del alumnado. Recuperar respuestas, identificar ideas previas y registrar interrogantes que orienten el trabajo.", "act"], ["Lluvia de ideas", "Inicio", "Presentar una pregunta o situación y solicitar aportaciones espontáneas. Registrar todas las ideas sin juzgarlas, agruparlas por categorías y recuperar las más relevantes.", "act"], ["Cuadro SQA", "Inicio y cierre", "Organizar los conocimientos en tres apartados: qué sé, qué quiero saber y qué aprendí. Completar el primero y segundo al inicio y recuperar el tercero durante el cierre.", "act"], ["Veo, pienso, me pregunto", "Inicio", "Presentar una imagen, objeto, texto o situación. Solicitar que el alumnado identifique lo que observa, formule interpretaciones y plantee preguntas.", "act"], ["Recuperación de experiencias previas", "Inicio", "Solicitar que los estudiantes compartan experiencias personales o comunitarias relacionadas con el contenido. Identificar coincidencias, diferencias y conocimientos que puedan aprovecharse.", "act"], ["Anticipación y predicción", "Inicio y desarrollo", "Presentar un título, imagen, problema o fragmento de información y solicitar que anticipen lo que sucederá o lo que podrían descubrir. Contrastar las predicciones con los resultados.", "act"], ["Lectura en voz alta compartida", "Desarrollo", "El docente y los estudiantes alternan la lectura de un texto. Realizar pausas para aclarar vocabulario, formular preguntas, anticipar acontecimientos e interpretar información.", "com"], ["Lectura guiada en pequeñas comunidades", "Desarrollo", "Organizar equipos, asignar fragmentos y proporcionar preguntas orientadoras. Cada equipo identifica información relevante, construye interpretaciones y comparte sus hallazgos.", "com"], ["Lectura por parejas", "Desarrollo", "Organizar parejas que alternen los papeles de lector y oyente. Después de cada fragmento, recuperar las ideas principales, aclarar dudas y formular preguntas.", "com"], ["Lectura con propósito", "Inicio y desarrollo", "Establecer previamente qué información se necesita localizar o comprender. Leer el texto buscando respuestas, evidencias, explicaciones o argumentos.", "com"], ["Pienso, me junto, comparto", "Desarrollo", "Plantear una pregunta, permitir que cada estudiante reflexione individualmente, intercambie sus ideas con una pareja y posteriormente comparta las conclusiones con el grupo.", "com"], ["Explicación con palabras propias", "Desarrollo", "Solicitar que los estudiantes expliquen un concepto o procedimiento utilizando su propio vocabulario, ejemplos y representaciones. Identificar interpretaciones incompletas.", "com"], ["Rompecabezas (Jigsaw)", "Desarrollo", "Dividir un tema en apartados. Asignar uno a cada integrante, organizar equipos de expertos y posteriormente regresar a los equipos originales para enseñar lo aprendido.", "col"], ["Trabajo colaborativo con roles", "Desarrollo", "Asignar responsabilidades como coordinación, lectura, registro, materiales y exposición. Establecer una meta común y rotar los roles para favorecer la participación de todos.", "col"], ["Tutoría entre pares", "Desarrollo", "Organizar parejas en las que un estudiante apoye a otro mediante preguntas, explicaciones y ejemplos. Alternar responsabilidades y evitar relaciones permanentes de dependencia.", "col"], ["Estaciones de aprendizaje", "Desarrollo", "Preparar diferentes espacios con actividades complementarias. Los equipos rotan por las estaciones y resuelven consignas relacionadas con un mismo propósito de aprendizaje.", "col"], ["Asamblea de aula", "Desarrollo y cierre", "Organizar un diálogo con turnos de participación, moderación y registro de acuerdos. Analizar problemas, expresar opiniones y establecer compromisos colectivos.", "col"], ["Círculo de diálogo", "Inicio, desarrollo y cierre", "Organizar al grupo para compartir experiencias, opiniones o reflexiones mediante turnos de participación y escucha respetuosa.", "col"], ["Construcción colectiva de acuerdos", "Inicio y desarrollo", "Presentar una situación que requiera organización grupal. Proponer alternativas, discutir su viabilidad y establecer acuerdos verificables.", "col"], ["Indagación guiada", "Desarrollo", "Plantear una pregunta investigable, recuperar conocimientos previos, formular hipótesis, obtener información, analizar resultados y elaborar conclusiones.", "ind"], ["Observación sistemática", "Desarrollo", "Observar un objeto, fenómeno o situación mediante criterios previamente establecidos. Registrar características, cambios, semejanzas y diferencias.", "ind"], ["Experimentación", "Desarrollo", "Formular una pregunta, proponer una explicación, establecer un procedimiento, realizar una experiencia, registrar resultados y contrastarlos con la hipótesis.", "ind"], ["Diario de campo", "Desarrollo", "Registrar observaciones con fecha, dibujos, descripciones, preguntas y descubrimientos derivados de una actividad de exploración o investigación.", "ind"], ["Entrevista", "Desarrollo", "Definir el propósito, elaborar preguntas abiertas, identificar a los informantes, realizar la entrevista y organizar las respuestas para analizarlas.", "ind"], ["Encuesta y análisis de datos", "Desarrollo", "Formular preguntas, definir a quiénes se consultará, recopilar respuestas, organizar frecuencias y representar los resultados mediante tablas o gráficas.", "ind"], ["Cartografía de la comunidad", "Desarrollo", "Elaborar un croquis del entorno e identificar lugares, servicios, recursos, problemáticas y relaciones entre los elementos representados.", "ind"], ["Búsqueda y contraste de información", "Desarrollo", "Consultar distintas fuentes, identificar información relevante, comparar coincidencias y diferencias y reconocer el origen de los datos.", "ind"], ["Estudio de caso", "Desarrollo", "Presentar una situación real o verosímil, identificar sus elementos, analizar causas y consecuencias y proponer alternativas sustentadas.", "ind"], ["Debate", "Desarrollo y cierre", "Presentar una pregunta controvertida, organizar posturas, preparar argumentos y evidencias, establecer turnos de participación y elaborar conclusiones.", "arg"], ["Juego de roles", "Desarrollo", "Representar situaciones mediante personajes o perspectivas diferentes. Analizar decisiones, consecuencias y puntos de vista.", "arg"], ["Dramatización", "Desarrollo y cierre", "Representar una situación, acontecimiento o contenido mediante personajes, diálogos y acciones. Recuperar posteriormente los aprendizajes de la representación.", "arg"], ["Escritura colaborativa", "Desarrollo", "Elaborar un texto en equipo. Distribuir responsabilidades, organizar ideas, redactar un borrador, revisar coherencia y ortografía y construir una versión final.", "arg"], ["Resolución colaborativa de problemas", "Desarrollo", "Presentar un problema, identificar lo que se necesita resolver, proponer procedimientos, comparar soluciones y justificar la estrategia seleccionada.", "arg"], ["Producción de materiales educativos", "Desarrollo y cierre", "Elaborar carteles, folletos, modelos, instructivos, maquetas u otros productos que comuniquen los aprendizajes construidos.", "arg"], ["Galería de productos", "Cierre", "Exponer los trabajos, permitir que los compañeros recorran la muestra y proporcionar comentarios relacionados con criterios previamente establecidos.", "arg"], ["Exposición con apoyo visual", "Cierre", "Preparar una presentación oral apoyada en carteles, esquemas, maquetas u otros recursos. Comunicar resultados y responder preguntas.", "arg"], ["Boleto de salida", "Cierre", "Responder individualmente una pregunta sobre el aprendizaje, una dificultad o una aplicación de lo trabajado. Utilizar las respuestas para identificar necesidades de seguimiento.", "eva"], ["Semáforo de autoevaluación", "Desarrollo y cierre", "Identificar el nivel de comprensión mediante tres categorías: verde, puedo hacerlo; amarillo, necesito practicar; rojo, necesito apoyo. Solicitar que expliquen su elección.", "eva"], ["Dos estrellas y un deseo", "Cierre", "Reconocer dos fortalezas de un trabajo y proponer una mejora específica, utilizando criterios relacionados con el propósito de aprendizaje.", "eva"], ["Coevaluación con lista de cotejo", "Desarrollo y cierre", "Revisar el trabajo de otro equipo mediante criterios conocidos. Registrar los aspectos logrados y las oportunidades de mejora.", "eva"], ["Autoevaluación reflexiva", "Cierre", "Analizar qué se aprendió, cómo se consiguió, qué dificultades aparecieron y qué se necesita fortalecer.", "eva"], ["Portafolio de evidencias", "Todo el proyecto", "Recopilar trabajos fechados, borradores, productos y reflexiones para observar los avances y las transformaciones durante el proyecto.", "eva"], ["Retroalimentación descriptiva", "Desarrollo y cierre", "Comunicar qué se logró, qué aspecto necesita mejorar y cuál es el siguiente paso concreto para avanzar.", "eva"], ["Conferencia breve de aprendizaje", "Desarrollo y cierre", "Conversar individualmente o en pequeños grupos sobre el avance, revisar una evidencia y acordar una acción de mejora.", "eva"]],
  famT: [["act", "Activación de conocimientos y recuperación de saberes", "Recuperar saberes previos y despertar el interés por el tema.", "Registro de ideas previas o preguntas del grupo.", ["Cuadro SQA", "Red de ideas o telaraña", "Mapa mental"]], ["com", "Comprensión, lectura y construcción de conocimientos", "Comprender textos e información y construir conocimientos con palabras propias.", "Explicación oral o escrita de las ideas principales.", ["Mapa conceptual", "Esquema jerárquico", "Cuadro comparativo"]], ["col", "Aprendizaje colaborativo y participación", "Organizar la participación y la responsabilidad compartida en el grupo.", "Acuerdos, roles cumplidos y producto del equipo.", ["Planificador del proyecto", "Registro de seguimiento"]], ["ind", "Indagación, investigación y exploración del entorno", "Investigar, observar y explorar el entorno para obtener información.", "Registro de datos u observaciones y conclusión.", ["Tabla de registro", "Tabla de frecuencias", "Croquis o mapa de la comunidad", "Mapa de actores"]], ["arg", "Argumentación, expresión y producción", "Argumentar, expresar y producir lo aprendido para comunicarlo.", "Producto o presentación con criterios acordados.", ["Cuadro de ventajas y desventajas", "Infografía", "Guion gráfico (storyboard)"]], ["eva", "Evaluación formativa y metacognición", "Recoger evidencias, reflexionar sobre lo aprendido y decidir los siguientes pasos.", "Registro de la reflexión y acción de mejora acordada.", ["Rúbrica visual", "Diario de aprendizaje", "Escalera de metacognición"]]],
  organizadores: [["Mapa mental", "Organiza ideas alrededor de un concepto central mediante ramas, palabras clave, imágenes y asociaciones. Favorece la recuperación y asociación de conocimientos.", "org"], ["Mapa conceptual", "Representa conceptos jerarquizados mediante conectores y palabras de enlace que expresan relaciones entre ellos.", "org"], ["Rueda de atributos", "Coloca un concepto central y distribuye alrededor sus características, cualidades, propiedades o ejemplos.", "org"], ["Esquema jerárquico", "Ordena información desde una idea general hasta sus categorías, subcategorías y detalles específicos.", "org"], ["Red de ideas o telaraña", "Relaciona un tema central con diferentes ideas y subtemas, sin exigir necesariamente una jerarquía.", "org"], ["Cuadro comparativo", "Contrasta dos o más elementos mediante criterios comunes para identificar semejanzas y diferencias.", "cmp"], ["Diagrama de Venn", "Representa gráficamente características exclusivas y compartidas entre dos o más conjuntos.", "cmp"], ["Cuadro de clasificación", "Distribuye información en categorías según características, propiedades o criterios previamente definidos.", "cmp"], ["Tabla de doble entrada", "Cruza dos criterios de clasificación para organizar información y localizar relaciones entre filas y columnas.", "cmp"], ["Matriz de análisis", "Organiza diferentes elementos frente a varios criterios para examinarlos, valorarlos y comparar sus características.", "cmp"], ["Línea del tiempo", "Ordena acontecimientos cronológicamente, incorporando fechas, periodos, personajes y acontecimientos relevantes.", "sec"], ["Diagrama de secuencia", "Representa los pasos o acontecimientos de un proceso en el orden en que ocurren.", "sec"], ["Diagrama de flujo", "Representa un procedimiento mediante símbolos, flechas y decisiones que permiten comprender cómo se desarrolla un proceso.", "sec"], ["Diagrama de ciclo", "Representa procesos repetitivos mediante etapas conectadas en una secuencia circular.", "sec"], ["Guion gráfico (storyboard)", "Organiza acontecimientos, historias o procedimientos mediante una secuencia de cuadros con ilustraciones y descripciones.", "sec"], ["Diagrama de causa y efecto", "Identifica y organiza las posibles causas de una situación problemática para analizar su origen.", "ana"], ["Árbol de problemas", "Representa el problema central en el tronco, sus causas en las raíces y sus consecuencias en las ramas.", "ana"], ["Árbol de decisiones", "Representa alternativas, posibles consecuencias y rutas de acción para seleccionar una decisión.", "ana"], ["Matriz de priorización", "Compara diferentes problemas o propuestas mediante criterios como importancia, urgencia, impacto o viabilidad.", "ana"], ["Cuadro de ventajas y desventajas", "Organiza argumentos favorables y desfavorables para analizar una propuesta o tomar decisiones fundamentadas.", "ana"], ["Tabla de registro", "Recopila observaciones, datos y resultados mediante filas y columnas.", "inv"], ["Tabla de frecuencias", "Organiza datos y contabiliza cuántas veces aparece cada respuesta o categoría.", "inv"], ["Gráfica estadística", "Representa datos mediante barras, líneas, sectores u otras formas visuales para facilitar su interpretación.", "inv"], ["Infografía", "Comunica información mediante textos breves, imágenes, datos y recursos visuales organizados.", "inv"], ["Mapa de actores", "Identifica personas, grupos e instituciones relacionados con una problemática o proyecto y sus posibles relaciones.", "inv"], ["Croquis o mapa de la comunidad", "Representa espacios, rutas, lugares relevantes, servicios y características del entorno.", "inv"], ["Cuadro SQA", "Recupera conocimientos previos, registra preguntas y permite reconocer los aprendizajes obtenidos.", "pla"], ["Planificador del proyecto", "Organiza actividades, responsables, recursos, productos y fechas de realización.", "pla"], ["Registro de seguimiento", "Permite documentar avances, dificultades, pendientes y acuerdos durante el desarrollo del proyecto.", "pla"], ["Diario de aprendizaje", "Registra qué se aprendió, cómo se aprendió, qué dificultades surgieron y qué falta por comprender.", "pla"], ["Escalera de metacognición", "Orienta la reflexión mediante preguntas sobre qué se aprendió, cómo se consiguió, para qué sirve y cómo puede aplicarse.", "pla"], ["Rúbrica visual", "Presenta criterios y niveles de desempeño de manera organizada para orientar la elaboración y revisión de un producto.", "pla"]],
  famO: [["org", "Organización y asociación de ideas"], ["cmp", "Comparación y clasificación"], ["sec", "Secuencias, procesos y temporalidad"], ["ana", "Análisis de problemas y toma de decisiones"], ["inv", "Investigación, registro y comunicación de información"], ["pla", "Planeación, reflexión y evaluación"]],
  adCond: {"mat": "Proponer materiales reutilizables, registros en cuaderno, observación del entorno y trabajo por estaciones con recursos compartidos.", "niv": "Ofrecer consignas graduadas, modelos parcialmente resueltos, apoyos visuales, tutoría entre pares y opciones de producto.", "tiempo": "Priorizar una actividad esencial, establecer un producto parcial viable y distribuir el trabajo entre sesiones.", "acc": "Permitir respuestas escritas, dibujos, tarjetas, grabaciones o participación en pareja antes de la puesta en común.", "socio": "Permitir respuestas escritas, dibujos, tarjetas, grabaciones o participación en pareja antes de la puesta en común.", "lng": "Permitir respuestas escritas, dibujos, tarjetas, grabaciones o participación en pareja antes de la puesta en común."},
  adInv: "Priorizar entrevistas, observación, croquis, registro de datos y análisis de fuentes del entorno, con medidas de seguridad y autorización cuando corresponda.",
  familias: [
    ['Platiquen en casa sobre lo que se hizo en la escuela y escuchen las preguntas de su hija o hijo.', 'Lean juntos un texto corto cada día: recados, etiquetas, cuentos o noticias.', 'Ayúdenle a conseguir materiales sencillos o de reúso para el proyecto.', 'Compartan historias, palabras o saberes de la familia relacionados con el tema.'],
    ['Observen juntos fenómenos de casa o del entorno y pregúntense por qué pasan.', 'Practiquen cuentas en situaciones reales: compras, recetas o medidas.', 'Ayúdenle a registrar datos o dibujos en su cuaderno.', 'Apoyen experimentos sencillos con cuidado y supervisión.'],
    ['Conversen sobre los problemas de la comunidad y cómo podrían resolverse.', 'Compartan cómo era el lugar donde viven antes y cómo es ahora.', 'Practiquen en casa acuerdos de convivencia y respeto.', 'Acompáñenle a observar su entorno y a cuidar la naturaleza.'],
    ['Pregúntenle cómo se sintió en la escuela y qué aprendió con sus compañeros.', 'Organicen juntos una actividad física o un juego en familia.', 'Fomenten hábitos de higiene, alimentación y descanso.', 'Animen a su hija o hijo a ayudar en tareas de casa y de la comunidad.']
  ],
  propuestas: [
    { m: 'Reflexión sobre los medios de comunicación', g: '1.º y 2.º', c: 0, s: [
      'Identificamos: preguntas sobre los medios que hay en casa (radio, televisión, celular, periódico).',
      'Recuperamos: encuesta breve a las familias sobre qué medios usan y para qué.',
      'Planificamos: acuerdos para elaborar un noticiero o periódico mural del grupo.',
      'Nos acercamos: escuchar o ver una noticia breve y distinguir quién la cuenta y a quién va dirigida.',
      'Integramos: preparar en equipos una noticia de la escuela con imagen y texto.',
      'Difundimos y consideramos: presentar el noticiero y escribir los acuerdos asamblearios.'] },
    { m: 'Organización e interpretación de datos', g: '1.º y 2.º', c: 1, s: [
      'Saberes de nuestra comunidad: ¿qué frutas, juegos o mascotas prefiere el grupo?',
      'Plan y acción: formular una pregunta y decidir cómo registrar las respuestas.',
      'Recoger respuestas con marcas o fichas y contarlas.',
      'Representar los datos en un pictograma o tabla en el pizarrón.',
      'Comunicación y aplicación: responder preguntas a partir del pictograma.',
      'Reflexión sobre nuestros aprendizajes y acuerdos asamblearios.'] },
    { m: 'Interacción motriz', g: '1.º y 2.º', c: 3, s: [
      'Punto de partida: juegos tradicionales de la familia y la comunidad.',
      'Lo que sé y lo que quiero saber: cómo se mueve mi cuerpo al correr, saltar y lanzar.',
      'Organicemos las actividades: circuito de movimiento con estaciones.',
      'Creatividad en marcha: crear en equipos un juego nuevo con reglas propias.',
      'Jugar el juego de otro equipo y proponer mejoras.',
      'Compartimos y evaluamos lo aprendido: feria de juegos con las familias y acuerdos asamblearios.'] },
    { m: 'Apoyos mutuos para favorecer los aprendizajes en el aula diversa', g: '1.º y 2.º', c: 3, s: [
      'Punto de partida: ¿en qué soy bueno y en qué necesito ayuda?',
      'Lo que sé y lo que quiero saber: mapa de talentos del grupo.',
      'Organicemos las actividades: parejas de apoyo para lectura, cálculo o dibujo.',
      'Creatividad en marcha: sesiones de tutoría entre pares con un reto sencillo.',
      'Registrar en un cartel cómo nos ayudamos.',
      'Compartimos y evaluamos lo aprendido: acuerdos asamblearios para ayudarnos.'] },
    { m: 'Aproximación a las tecnologías de la información y la comunicación', g: '1.º y 2.º', c: 3, s: [
      'Punto de partida: aparatos para comunicarnos en casa y en la comunidad.',
      'Lo que sé y lo que quiero saber: para qué sirven y qué cuidados requieren.',
      'Organicemos las actividades: entrevista a un familiar sobre cómo se comunicaba de niño.',
      'Creatividad en marcha: línea del tiempo de los medios para comunicarnos.',
      'Reglas para usar con cuidado el celular y la computadora.',
      'Compartimos y evaluamos lo aprendido: cartel de acuerdos asamblearios.'] },
    { m: 'Análisis e intercambio de comentarios sobre empaques de productos y anuncios publicitarios', g: '3.º y 4.º', c: 0, s: [
      'Lo que sabemos: traer empaques de casa y comentar qué información tienen.',
      'Lo que haremos: analizar empaques y anuncios para comprar de forma informada.',
      'Lo que necesitamos saber: identificar marca, ingredientes, frases e imágenes que convencen.',
      'Nos acercamos: comparar dos anuncios del mismo producto.',
      'Lo construimos: diseñar en equipo un anuncio honesto de un producto local.',
      'Lo comunicamos y revisamos la experiencia: exposición y acuerdos asamblearios.'] },
    { m: 'Multiplicación y división, su relación como operaciones inversas', g: '5.º y 6.º', c: 1, s: [
      'Saberes de nuestra comunidad: repartos y compras en la tiendita o el mercado.',
      'Indagamos: problemas de reparto y agrupamiento con material concreto.',
      'Comprendemos: relación entre multiplicar y dividir con tablas y arreglos.',
      'Resolver en parejas problemas inventados por el grupo.',
      'Socializamos y aplicamos: presupuesto para una actividad escolar.',
      'Reflexionamos el camino andado y acuerdos asamblearios.'] },
    { m: 'Cuerpos geométricos y sus características', g: '5.º y 6.º', c: 1, s: [
      'Saberes de nuestra comunidad: objetos con forma de prisma, cilindro, cono o pirámide.',
      'Indagamos: clasificar objetos por caras, aristas y vértices.',
      'Comprendemos: construir cuerpos con plastilina y palillos o con desarrollos planos.',
      'Registrar en tabla las características de cada cuerpo.',
      'Socializamos y aplicamos: diseñar un empaque con un cuerpo geométrico.',
      'Reflexionamos el camino andado y acuerdos asamblearios.'] },
    { m: 'Registro y resumen de información consultada en fuentes (parcial)', g: '1.º y 2.º', c: 0, s: [
      'Identificamos: preguntas sobre un tema del proyecto en curso.',
      'Recuperamos: dónde buscar (personas, libros, carteles).',
      'Nos acercamos: escuchar o leer una fuente y subrayar lo importante.',
      'Registrar en una ficha con dibujo y palabras clave.',
      'Integramos: resumir en equipo lo encontrado.',
      'Difundimos: compartir las fichas y acuerdos asamblearios.'] },
    { m: 'Ubicación espacial (parcial)', g: '5.º y 6.º', c: 1, s: [
      'Saberes de nuestra comunidad: cómo llegar de la escuela a lugares cercanos.',
      'Indagamos: dibujar croquis con referencias.',
      'Comprendemos: plano cartesiano con una cuadrícula en el patio.',
      'Ubicar puntos y trazar recorridos con coordenadas.',
      'Socializamos y aplicamos: mapa del tesoro del grupo.',
      'Reflexionamos el camino andado y acuerdos asamblearios.'] }
  ],
  // Días sin clase del calendario SEP 2026-2027 (educación básica), según lo publicado en julio de 2026: CTE, suspensiones, vacaciones y registro de calificaciones (185 días).
  calendario2026: {
    inicio: '2026-08-31', fin: '2027-07-09',
    noLab: ['2026-09-16', '2026-09-25', '2026-10-30', '2026-11-02', '2026-11-13', '2026-11-16', '2026-11-27',
      '2026-12-21:2027-01-06', '2027-01-29', '2027-02-01', '2027-02-26', '2027-03-05', '2027-03-15',
      '2027-03-22:2027-04-02', '2027-04-30', '2027-05-05', '2027-05-28', '2027-06-25', '2027-07-02']
  }
};
