'use strict';

function send(req, res, status, body) {
  const origin = process.env.ALLOWED_ORIGIN || '';

  if (origin) {
    res.set('Access-Control-Allow-Origin', origin);
    res.set('Vary', 'Origin');
  }

  res.set('Access-Control-Allow-Methods', 'GET,POST,PUT,OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Content-Type,Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(204).send('');
  }

  return res.status(status).json(body);
}

function parseBody(req) {
  if (req.body && typeof req.body === 'object') {
    return req.body;
  }

  try {
    return JSON.parse(req.rawBody?.toString('utf8') || '{}');
  } catch {
    return {};
  }
}

module.exports = { send, parseBody };
