// Shared helpers for the auth E2E suite. Every spec uses a fresh, unique email so
// tests stay independent (no shared state, any order) against the test database.
export const PASSWORD = 'password123';

let counter = 0;

/** A unique email per call, so concurrent/independent tests never collide. */
export function uniqueEmail(prefix = 'qa'): string {
  counter += 1;
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${process.pid}-${counter}-${rand}@example.com`;
}
