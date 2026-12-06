import { createContext, useContext } from 'react';

/**
 * Safely checks whether WebGL is supported in the current browser environment.
 * Returns `false` in Node/Vitest or headless contexts lacking WebGL.
 */
export function isWebGLAvailable(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      canvas.getContext('webgl2') ||
        canvas.getContext('webgl') ||
        canvas.getContext('experimental-webgl')
    );
  } catch {
    return false;
  }
}

export const SharedWebGLContext = createContext<boolean>(false);

export function useSharedWebGL(): boolean {
  return useContext(SharedWebGLContext);
}
