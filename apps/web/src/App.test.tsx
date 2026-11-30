import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { App } from './App.js';
import { i18nReady } from './i18n/index.js';
import en from './i18n/locales/en.json';

describe('web shell', () => {
  beforeAll(() => i18nReady);
  afterEach(cleanup);

  it('renders strings from i18n keys', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: en.shell.title })).toBeTruthy();
    expect(screen.getByText(en.shell.tagline)).toBeTruthy();
  });
});
