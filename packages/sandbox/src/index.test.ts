import { describe, expect, it } from 'vitest';
import { packageName } from './index.js';

describe('@crewline/sandbox', () => {
  it('resolves from source', () => {
    expect(packageName).toBe('@crewline/sandbox');
  });
});
