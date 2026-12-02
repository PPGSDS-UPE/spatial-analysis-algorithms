'use client';

import { useEffect } from 'react';

const KEYBOARD_KEYS = new Set([
  'Tab',
  'Enter',
  ' ',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
]);

/**
 * Marca no `<html>` como a pessoa está navegando: `data-input-modality="keyboard"` depois de Tab,
 * Enter, Espaço ou setas, e `"pointer"` depois de um clique ou toque. Alguns navegadores tratam a
 * abertura de um menu por clique como foco de teclado (`:focus-visible`); o CSS usa este atributo
 * para desenhar o foco visível só quando o teclado está de fato em uso.
 */
export function useInputModality() {
  useEffect(() => {
    const root = document.documentElement;

    function handleKeyDown(event: KeyboardEvent) {
      if (KEYBOARD_KEYS.has(event.key)) root.dataset.inputModality = 'keyboard';
    }

    function handlePointerDown() {
      root.dataset.inputModality = 'pointer';
    }

    document.addEventListener('keydown', handleKeyDown, true);
    document.addEventListener('pointerdown', handlePointerDown, true);

    return () => {
      document.removeEventListener('keydown', handleKeyDown, true);
      document.removeEventListener('pointerdown', handlePointerDown, true);
      delete root.dataset.inputModality;
    };
  }, []);
}
