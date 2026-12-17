'use strict';

const { db } = require('../../shared/clients');
const { send, parseBody } = require('../../shared/http');

exports.alerts = async (req, res) => {
  if (req.method === 'OPTIONS') return send(req, res, 204, {});
  if (!['GET', 'POST'].includes(req.method)) {
    return send(req, res, 405, { error: 'Use GET or POST' });
  }

  try {
    if (req.method === 'POST') {
      const body = parseBody(req);

      if (!body.alertId) {
        return send(req, res, 400, { error: 'alertId is required' });
      }

      await db().collection('alerts').doc(String(body.alertId)).set({
        acknowledged: Boolean(body.acknowledged),
        acknowledgedAt: new Date().toISOString()
      }, { merge: true });

      return send(req, res, 200, {
        ok: true,
        alertId: body.alertId
      });
    }

    const snapshot = await db()
      .collection('alerts')
      .orderBy('createdAt', 'desc')
      .limit(100)
      .get();

    return send(req, res, 200, {
      alerts: snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }))
    });
  } catch (error) {
    console.error('alerts error', error);
    return send(req, res, 500, {
      error: 'Unable to process alerts'
    });
  }
};
