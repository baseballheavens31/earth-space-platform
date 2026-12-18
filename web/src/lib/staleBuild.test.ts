import { describe, expect, it } from 'vitest';
import { isChunkLoadError } from './staleBuild';

describe('stale build detection', () => {
  it('recognises the errors browsers give for missing code files', () => {
    expect(isChunkLoadError(new TypeError('Failed to fetch dynamically imported module: https://x/assets/A-1.js'))).toBe(true);
    expect(isChunkLoadError(new TypeError('Importing a module script failed.'))).toBe(true); // Safari
    expect(isChunkLoadError(new Error('error loading dynamically imported module'))).toBe(true); // Firefox
  });
  it('leaves other errors alone', () => {
    expect(isChunkLoadError(new Error('Cannot read properties of undefined'))).toBe(false);
  });
});
