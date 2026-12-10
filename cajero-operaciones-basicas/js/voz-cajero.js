/*
 * El cajero de las Operaciones Básicas — voz-cajero.js
 * Autor: Prof. Eduardo Kantún Martínez · Licencia MIT
 *
 * Jugar con la voz. El micrófono es el motor común Voz Accesible (js/voz-accesible.js, el mismo de
 * Organizatones, NoteKiebres, Vozcalizador, EVAU y Tandas de acomodo). Aquí solo están las órdenes del juego.
 * No toca las reglas: solo presiona los mismos botones y llena el mismo cuadro de respuesta que la niña o el niño.
 */
(function () {
  'use strict';
  if (!window.VozAccesible) return;
  const $ = (s) => document.querySelector(s);
  const V = window.VozAccesible;

  /* ---------- números dichos con letra (0 a 999) ---------- */
  const UNIDADES = { cero: 0, un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9 };
  const ESPECIALES = { diez: 10, once: 11, doce: 12, trece: 13, catorce: 14, quince: 15, dieciseis: 16, diecisiete: 17, dieciocho: 18,
    diecinueve: 19, veinte: 20, veintiun: 21, veintiuno: 21, veintiuna: 21, veintidos: 22, veintitres: 23, veinticuatro: 24,
    veinticinco: 25, veintiseis: 26, veintisiete: 27, veintiocho: 28, veintinueve: 29 };
  const DECENAS = { treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60, setenta: 70, ochenta: 80, noventa: 90 };
  const CENTENAS = { cien: 100, ciento: 100, doscientos: 200, doscientas: 200, trescientos: 300, trescientas: 300, cuatrocientos: 400,
    cuatrocientas: 400, quinientos: 500, quinientas: 500, seiscientos: 600, seiscientas: 600, setecientos: 700, setecientas: 700,
    ochocientos: 800, ochocientas: 800, novecientos: 900, novecientas: 900 };
  /** Devuelve el número que hay en la frase (en cifras o con letra), o null. «ciento veintitrés» → 123 */
  function numeroDicho(s) {
    const cifras = s.match(/\b(\d{1,3})\b/);
    if (cifras) return Number(cifras[1]);
    let total = null;
    for (const w of s.split(' ')) {
      if (w === 'y') continue;
      const v = CENTENAS[w] ?? ESPECIALES[w] ?? DECENAS[w] ?? UNIDADES[w];
      if (v === undefined) { if (total !== null) break; continue; }
      total = (total || 0) + v;
    }
    return total !== null && total <= 999 ? total : null;
  }

  const visible = (el) => el && !el.hidden && !el.closest('[hidden]') && el.getClientRects().length > 0;
  /** El botón grande de la jugada actual cuyo texto empieza con alguna de estas palabras */
  function botonJugada(...inicios) {
    return [...document.querySelectorAll('#acciones button')].find((b) => visible(b) &&
      inicios.some((w) => V.normalizar(b.textContent).replace(/^[^a-z]+/, '').startsWith(w)));
  }
  const tocar = (b, aviso) => { if (!b) return false; b.click(); if (aviso) V.aviso(aviso); return true; };

  function responder(n) {
    const caja = $('#respuesta');
    if (!visible(caja)) { V.aviso('Ahora no hay que escribir un número.', 2600); return true; }
    caja.value = String(n);
    caja.dispatchEvent(new Event('input', { bubbles: true }));
    caja.form.requestSubmit();
    V.aviso('Escribí ' + n + '.');
    return true;
  }

  const enJuego = () => visible($('#pantalla-juego'));
  const enInicio = () => visible($('#pantalla-inicio'));
  function opcion(nombre, valor) {
    const r = document.querySelector(`#form-inicio input[name="${nombre}"][value="${valor}"]`);
    if (!r || !enInicio()) return false;
    r.click(); V.aviso('Elegido.'); return true;
  }

  V.iniciar({
    idioma: 'es-MX', color: '#1565C0', colorActivo: '#C62828', posicion: 'abajo-derecha', recordar: 'cajero-voz',
    nombreApp: 'El cajero', leerRespuestas: false,
    notaAyuda: 'La voz la procesa el navegador (en Chrome, Google): no digas nombres.',
    ayudaBase: {
      'Tocar cualquier botón por su nombre': ['toca empezar', 'toca continuar partida', 'toca acerca de'],
      'Escribir': null, 'Dictado largo con puntuación y corrección': null, 'Cuando hay varios botones iguales': null,
      'Moverte': ['regresa'], 'Ventanas y confirmaciones': ['cerrar', 'entendido'],
      'Leer en voz alta': ['lee', 'calla', 'lee más despacio'], 'Corregir': ['otra vez']
    },
    comandos: [
      { nombre: 'Tirar', ejemplos: ['tira los dados', 'tira el dado'],
        patron: /^(tira|tirar|tiro|tiramos|lanza|lanzar|avienta|aviento|echa|echale)( los| el| un)?( dados?)?$/,
        hacer: () => tocar($('#btn-tirar')) || (V.aviso('Ahora no toca tirar.', 2400), true) },
      { nombre: 'Decir el número', ejemplos: ['salieron siete', 'son 12', 'tengo ciento veinte', 'la respuesta es 45'],
        patron: (s) => enJuego() && numeroDicho(s) !== null &&
          /^((la respuesta es|respuesta|salieron|salio|salen|son|es|tengo|tiene|tienes|hay|cuento|conte|el total es|en total|total|creo que)\s+)?[\w\s]+$/.test(s) &&
          !/\b(dados?|ficha|fichas|roja|rojas|azul|azules|amarilla|amarillas|jugador|jugadores)\b/.test(s),
        hacer: (m, s) => responder(numeroDicho(s)) },
      { nombre: 'Canjear y cambiar', ejemplos: ['canjea', 'cambia la roja', 'desagrupa'],
        patron: /^(canjea|canjear|canjealas|canjeo|haz el canje|cambia|cambiar|cambialas|cambiala|desagrupa|desagrupar|deshaz la ficha)\b/,
        hacer: () => tocar(botonJugada('canjear', 'cambiar', 'si')) || (V.aviso('Ahora no hay nada que canjear.', 2400), true) },
      { nombre: 'Decir que no hay canje', ejemplos: ['no hay canje', 'sigue'],
        patron: /^(no|no hay canje|no hay que canjear|no canjeo|sigue|seguir|sigamos)$/,
        hacer: () => tocar(botonJugada('no')) || (V.aviso('Ahora no hay que decidir un canje.', 2400), true) },
      { nombre: 'Pagar', ejemplos: ['paga', 'pagar todo'],
        patron: /^(paga|pagar|pagale|pago|paga todo|pagar todo|pagale al cajero)\b/,
        hacer: () => tocar(botonJugada('pagar')) || (V.aviso('Ahora no hay que pagar.', 2400), true) },
      { nombre: 'Pasar el turno', ejemplos: ['pasa los dados', 'siguiente jugador'],
        patron: /^(pasa|pasar|pasale|pasamos)( los)? dados|^(siguiente|otro) jugador$|^le toca al otro$/,
        hacer: () => tocar(botonJugada('pasar')) || (V.aviso('Todavía no se pasan los dados.', 2400), true) },
      { nombre: 'Leer el juego', ejemplos: ['lee', 'qué pasó', 'cuánto tengo'],
        patron: /^(lee|leer|leelo|leeme|lee en voz alta|lee el juego|que paso|que dice|cuanto tengo|como voy)$/,
        hacer: () => { const b = $('#btn-leer'); if (b && !b.hidden) b.click(); else V.decir(($('#titulo-juego')?.textContent || '') + '. ' + ($('#mensaje')?.textContent || '')); } },
      { nombre: 'Elegir el juego', ejemplos: ['suma', 'resta', 'dos jugadores', 'un dado', 'empezar'],
        patron: (s) => enInicio() && /^(juego de |cajero de la |modo )?(suma|resta|sumar|restar)$|^(un|1|uno|dos|2) (jugador|jugadores|dado|dados)$|^(solo|en solitario|yo solo|yo sola)$|^(empieza|empezar|empezamos|comienza|a jugar|jugar)( el juego)?$/.test(s),
        hacer: (m, s) => {
          if (/suma|sumar/.test(s)) return opcion('modo', 'suma');
          if (/resta|restar/.test(s)) return opcion('modo', 'resta');
          if (/jugador/.test(s) || /solo|solitario|sola/.test(s)) return opcion('jugadores', /dos|2/.test(s) ? '2' : '1');
          if (/dado/.test(s)) return opcion('dados', /dos|2/.test(s) ? '2' : '1');
          $('#form-inicio').requestSubmit(); return true;
        } },
      { nombre: 'Centenas, decenas y unidades', ejemplos: ['muestra centenas decenas y unidades', 'quita el tablero'],
        patron: /^(muestra|mostrar|ver|ensena|pon|quita|oculta|esconde)( el)?( tablero)?( de)?( (c d u|cdu|centenas))/,
        hacer: (m, s) => { const c = $('#ver-cdu'); if (!c) return false; const on = !/^(quita|oculta|esconde)/.test(s); if (c.checked !== on) c.click(); return true; } },
      { nombre: 'Guardar el registro', ejemplos: ['guarda el registro'],
        patron: /^(guarda|guardar|saca|toma)( el| la)? (registro|foto|imagen)/,
        hacer: () => tocar($('#btn-exportar')) },
      { nombre: 'Otra partida', ejemplos: ['jugar otra vez', 'nueva partida'],
        patron: /^(jugar otra vez|otra partida|nueva partida|volver a jugar|otra vez a jugar)$/,
        hacer: () => tocar(botonJugada('jugar')) || tocar($('#btn-nueva')) }
    ]
  });
})();
