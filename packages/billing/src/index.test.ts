import { describe, expect, it } from 'vitest';
import { packageName } from './index.js';

describe('@crewline/billing', () => {
  it('resolves from source', () => {
    expect(packageName).toBe('@crewline/billing');
  });
});
