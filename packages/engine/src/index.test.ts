import { describe, expect, it } from 'vitest';
import { packageName } from './index.js';

describe('@crewline/engine', () => {
  it('resolves from source', () => {
    expect(packageName).toBe('@crewline/engine');
  });
});
