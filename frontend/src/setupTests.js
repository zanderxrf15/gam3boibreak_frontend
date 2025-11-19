import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

// cleans up DOM after each test so it doesn't cause any interference
afterEach(() => {
  cleanup();
});