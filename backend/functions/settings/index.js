'use strict';

const { db } = require('../../shared/clients');
const { send, parseBody } = require('../../shared/http');
const {
  DEFAULT_THRESHOLDS,
  validateThresholds
} = require('../../shared/thresholds');

exports.settings = async (req, res) => {
  if (req.method === 'OPTIONS') {
    return send(req, res, 204, {});
  }

  if (!['GET', 'PUT'].includes(req.method)) {
    return send(req, res, 405, { error: 'Use GET or PUT' });
  }

  try {
    const settingsRef = db()
      .collection('workspaceSettings')
      .doc('monitoring');

    if (req.method === 'GET') {
      const snapshot = await settingsRef.get();

      if (!snapshot.exists) {
        return send(req, res, 200, {
          thresholds: { ...DEFAULT_THRESHOLDS },
          updatedAt: null
        });
      }

      const stored = snapshot.data();
      const validation = validateThresholds(stored.thresholds);

      return send(req, res, 200, {
        thresholds: validation.valid
          ? validation.thresholds
          : { ...DEFAULT_THRESHOLDS },
        updatedAt: stored.updatedAt || null
      });
    }

    const body = parseBody(req);
    const validation = validateThresholds(body.thresholds);

    if (!validation.valid) {
      return send(req, res, 400, {
        error: validation.error
      });
    }

    const updatedAt = new Date().toISOString();

    await settingsRef.set({
      thresholds: validation.thresholds,
      updatedAt
    }, { merge: true });

    return send(req, res, 200, {
      ok: true,
      thresholds: validation.thresholds,
      updatedAt
    });
  } catch (error) {
    console.error('settings error', error);

    return send(req, res, 500, {
      error: 'Unable to read or save workspace settings'
    });
  }
};
