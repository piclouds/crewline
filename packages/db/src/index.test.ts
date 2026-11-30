import { describe, expect, it } from 'vitest';
import { packageName } from './index.js';

describe('@crewline/db', () => {
  it('resolves from source', () => {
    expect(packageName).toBe('@crewline/db');
  });
});
