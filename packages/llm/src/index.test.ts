import { describe, expect, it } from 'vitest';
import { packageName } from './index.js';

describe('@crewline/llm', () => {
  it('resolves from source', () => {
    expect(packageName).toBe('@crewline/llm');
  });
});
