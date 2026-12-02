/**
 * Dictado de notas con la Web Speech API.
 *
 * El navegador transcribe; nosotros solo pegamos el texto en la nota. Estos
 * helpers son puros para poder testearlos sin micrófono.
 */

export interface ResultadoDictado {
  isFinal: boolean;
  readonly 0: { readonly transcript: string };
}

export interface EventoResultadoDictado {
  results: ArrayLike<ResultadoDictado>;
}

export interface EventoErrorDictado {
  error: string;
}

export interface ReconocimientoDictado {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((evento: EventoResultadoDictado) => void) | null;
  onerror: ((evento: EventoErrorDictado) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

type ConstructorReconocimiento = new () => ReconocimientoDictado;

interface VentanaConDictado {
  SpeechRecognition?: ConstructorReconocimiento;
  webkitSpeechRecognition?: ConstructorReconocimiento;
}

function asVentana(ventana: unknown): VentanaConDictado | null {
  if (!ventana || typeof ventana !== 'object') return null;
  return ventana as VentanaConDictado;
}

/** true si el navegador expone la Web Speech API. */
export function soportaDictado(ventana: unknown = globalThis): boolean {
  const w = asVentana(ventana);
  return Boolean(w?.SpeechRecognition ?? w?.webkitSpeechRecognition);
}

/**
 * Crea el reconocedor o null si el navegador no lo soporta.
 * Se usa el constructor estándar y, si no está, el prefijado de WebKit.
 */
export function crearReconocimientoDictado(
  ventana: unknown = globalThis,
): ReconocimientoDictado | null {
  const w = asVentana(ventana);
  const Constructor = w?.SpeechRecognition ?? w?.webkitSpeechRecognition;
  return Constructor ? new Constructor() : null;
}

/** Agrega lo dictado a la nota sin pegar palabras ni duplicar espacios. */
export function agregarDictado(notaActual: string, transcripto: string): string {
  const agregado = transcripto.trim();
  if (!agregado) return notaActual;
  if (!notaActual) return agregado;
  const separador = /\s$/.test(notaActual) ? '' : ' ';
  return `${notaActual}${separador}${agregado}`;
}

/** Texto completo de los resultados: lo final más lo que todavía se escucha. */
export function textoDeResultados(resultados: ArrayLike<ResultadoDictado>): string {
  const partes: string[] = [];
  for (let indice = 0; indice < resultados.length; indice += 1) {
    const transcript = resultados[indice]?.[0]?.transcript?.trim();
    if (transcript) partes.push(transcript);
  }
  return partes.join(' ');
}

/** Mensaje accionable para cada error típico del dictado. */
export function mensajeErrorDictado(codigo: string): string {
  switch (codigo) {
    case 'not-allowed':
    case 'service-not-allowed':
      return 'El dictado necesita permiso de micrófono.';
    case 'no-speech':
      return 'No se escuchó nada. Probá de nuevo.';
    case 'network':
      return 'El dictado necesita conexión a internet.';
    case 'audio-capture':
      return 'No se encontró un micrófono disponible.';
    default:
      return 'No se pudo dictar la nota. Probá de nuevo.';
  }
}
