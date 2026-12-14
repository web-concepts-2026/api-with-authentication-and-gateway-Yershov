import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { signToken, verifyToken } from '../jwt.js';

const SECRET = 'test-secret';
const PAYLOAD = { login: 'admin', iat: 1000, exp: 1900 };

describe('jwt pure functions', () => {
  it('signs and verifies a valid token before exp', () => {
    const token = signToken(PAYLOAD, SECRET);
    const decoded = verifyToken(token, SECRET, 1500);

    assert.equal(decoded.login, 'admin');
    assert.equal(decoded.iat, 1000);
    assert.equal(decoded.exp, 1900);
  });

  it('returns null when token is expired', () => {
    const token = signToken(PAYLOAD, SECRET);
    const decoded = verifyToken(token, SECRET, 2000);

    assert.equal(decoded, null);
  });

  it('returns null when secret does not match', () => {
    const token = signToken(PAYLOAD, SECRET);
    const decoded = verifyToken(token, 'wrong-secret', 1500);

    assert.equal(decoded, null);
  });

  it('returns null for malformed or empty token', () => {
    assert.equal(verifyToken('not.a.valid.jwt', SECRET, 1500), null);
    assert.equal(verifyToken('', SECRET, 1500), null);
  });
});