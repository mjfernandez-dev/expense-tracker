import { describe, expect, it } from 'vitest';

import {
  agregarDictado,
  crearReconocimientoDictado,
  mensajeErrorDictado,
  soportaDictado,
  textoDeResultados,
} from './dictadoNota';

class ReconocimientoFalso {
  lang = '';
  continuous = false;
  interimResults = false;
  onresult: unknown = null;
  onerror: unknown = null;
  onend: unknown = null;
  onstart: unknown = null;
  start(): void {}
  stop(): void {}
  abort(): void {}
}

const resultado = (transcript: string, isFinal = false) => ({
  isFinal,
  0: { transcript },
});

describe('agregarDictado', () => {
  it('usa el texto dictado cuando la nota está vacía', () => {
    expect(agregarDictado('', '  compré pan  ')).toBe('compré pan');
  });

  it('agrega el dictado separado por un espacio', () => {
    expect(agregarDictado('nota previa', 'y leche')).toBe('nota previa y leche');
  });

  it('no agrega un espacio de más si la nota ya termina en salto de línea', () => {
    expect(agregarDictado('nota previa\n', 'y leche')).toBe('nota previa\ny leche');
  });

  it('deja la nota intacta si no se dictó nada', () => {
    expect(agregarDictado('nota previa', '   ')).toBe('nota previa');
  });
});

describe('textoDeResultados', () => {
  it('combina lo final con lo que todavía se está escuchando', () => {
    expect(textoDeResultados([resultado('compré pan', true), resultado('y leche')])).toBe(
      'compré pan y leche',
    );
  });

  it('ignora resultados vacíos', () => {
    expect(textoDeResultados([resultado('  ', true), resultado('leche')])).toBe('leche');
  });

  it('devuelve vacío cuando no hay resultados', () => {
    expect(textoDeResultados([])).toBe('');
  });
});

describe('soportaDictado', () => {
  it('reconoce el constructor estándar', () => {
    expect(soportaDictado({ SpeechRecognition: ReconocimientoFalso })).toBe(true);
  });

  it('reconoce el constructor con prefijo webkit', () => {
    expect(soportaDictado({ webkitSpeechRecognition: ReconocimientoFalso })).toBe(true);
  });

  it('no rompe cuando el navegador no lo soporta', () => {
    expect(soportaDictado({})).toBe(false);
    expect(soportaDictado(undefined)).toBe(false);
  });
});

describe('crearReconocimientoDictado', () => {
  it('crea una instancia con el constructor disponible', () => {
    const reconocimiento = crearReconocimientoDictado({
      webkitSpeechRecognition: ReconocimientoFalso,
    });

    expect(reconocimiento).toBeInstanceOf(ReconocimientoFalso);
  });

  it('devuelve null cuando no hay soporte', () => {
    expect(crearReconocimientoDictado({})).toBeNull();
  });
});

describe('mensajeErrorDictado', () => {
  it('explica que falta permiso de micrófono', () => {
    expect(mensajeErrorDictado('not-allowed')).toContain('micrófono');
    expect(mensajeErrorDictado('service-not-allowed')).toContain('micrófono');
  });

  it('explica que el dictado necesita conexión', () => {
    expect(mensajeErrorDictado('network')).toContain('conexión');
  });

  it('tiene un mensaje genérico para el resto', () => {
    expect(mensajeErrorDictado('algo-raro')).toBe(
      'No se pudo dictar la nota. Probá de nuevo.',
    );
  });
});
