// 🎨 Los paquetes de texturas del bot de texturas (idea de Mathias)
import { describe, it, expect } from 'vitest';
import { PACKS, leerPack, packDeTecla, estiloDeMezcla, estiloPorLugar, MEZCLABLES } from '../src/texturas.js';

describe('🎨 paquetes de texturas', () => {
  it('son 6: normal, plastilina, peluche y mezcla (de Mathias), píxel y cartón', () => {
    expect(PACKS.map(p => p.id)).toEqual(['normal', 'plastilina', 'peluche', 'pixel', 'carton', 'mezcla']);
  });
  it('lo guardado roto o viejo vuelve al normal', () => {
    expect(leerPack('peluche')).toBe('peluche');
    expect(leerPack('arcoiris')).toBe('normal');
    expect(leerPack(null)).toBe('normal');
  });
  it('las teclas 1 a 6 eligen un paquete; el 7 no hace nada', () => {
    expect(packDeTecla(1)).toBe('normal');
    expect(packDeTecla(2)).toBe('plastilina');
    expect(packDeTecla(5)).toBe('carton');
    expect(packDeTecla(6)).toBe('mezcla');
    expect(packDeTecla(7)).toBe(null);
  });
  it('🎲 en la mezcla, a cada cosa le toca siempre el mismo estilo (y se usan los 4)', () => {
    expect(estiloDeMezcla('rojo-123')).toBe(estiloDeMezcla('rojo-123'));
    const usados = new Set(Array.from({ length: 60 }, (_, i) => estiloDeMezcla('mat-' + i)));
    expect([...usados].sort()).toEqual([...MEZCLABLES].sort());
  });
  it('🎲 las paredes de la mezcla: cada lugar con su estilo, y siempre el mismo en el mismo lugar', () => {
    expect(estiloPorLugar(3, 0, 7)).toBe(estiloPorLugar(3.1, 0, 7.1));
    const usados = new Set(Array.from({ length: 40 }, (_, i) => estiloPorLugar(i * 1.5, 1.4, -i)));
    expect(usados.size).toBe(4);
  });
});
