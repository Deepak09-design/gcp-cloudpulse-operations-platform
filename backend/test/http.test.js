'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { send, parseBody } = require('../shared/http');

function mockResponse() {
  return {
    headers: {},
    statusCode: null,
    body: null,
    set(key, value) {
      this.headers[key] = value;
      return this;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
    send(body) {
      this.body = body;
      return this;
    }
  };
}

test('CORS preflight returns 204 and allows PUT', () => {
  const req = { method: 'OPTIONS' };
  const res = mockResponse();

  send(req, res, 204, {});

  assert.equal(res.statusCode, 204);
  assert.equal(
    res.headers['Access-Control-Allow-Methods'],
    'GET,POST,PUT,OPTIONS'
  );
});

test('JSON response uses the requested status', () => {
  const req = { method: 'GET' };
  const res = mockResponse();

  send(req, res, 200, { ok: true });

  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, { ok: true });
});

test('parseBody reads an object body', () => {
  assert.deepEqual(parseBody({ body: { title: 'Test incident' } }), {
    title: 'Test incident'
  });
});

test('parseBody safely handles invalid JSON', () => {
  assert.deepEqual(parseBody({ rawBody: Buffer.from('{invalid') }), {});
});
