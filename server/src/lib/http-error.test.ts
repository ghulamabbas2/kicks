import { describe, expect, it } from '@jest/globals';

import { HttpError } from './http-error.js';

describe('HttpError', () => {
  it('carries the status and message', () => {
    const err = new HttpError(409, 'Conflict');
    expect(err.status).toBe(409);
    expect(err.message).toBe('Conflict');
  });

  it('is an Error with the HttpError name', () => {
    const err = new HttpError(401, 'Nope');
    expect(err).toBeInstanceOf(Error);
    expect(err.name).toBe('HttpError');
  });

  it('is catchable as an Error and preserves a stack', () => {
    expect(() => {
      throw new HttpError(500, 'Boom');
    }).toThrow('Boom');
    expect(typeof new HttpError(500, 'Boom').stack).toBe('string');
  });
});
