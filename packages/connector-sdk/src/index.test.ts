import { describe, expect, it } from 'vitest';
import { packageName } from './index.js';

describe('@crewline/connector-sdk', () => {
  it('resolves from source', () => {
    expect(packageName).toBe('@crewline/connector-sdk');
  });
});
