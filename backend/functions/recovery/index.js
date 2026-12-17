'use strict';

const { db } = require('../../shared/clients');
const { send, parseBody } = require('../../shared/http');

exports.recovery = async (req, res) => {
  if (req.method === 'OPTIONS') return send(req, res, 204, {});
  if (req.method !== 'POST') {
    return send(req, res, 405, { error: 'Use POST' });
  }

  try {
    const body = parseBody(req);
    const incidentId = String(body.incidentId || '');
    const status = String(body.status || '');

    if (!incidentId || !['Open', 'Investigating', 'Resolved'].includes(status)) {
      return send(req, res, 400, {
        error: 'Valid incidentId and status are required'
      });
    }

    const incidentRef = db().collection('incidents').doc(incidentId);

    await db().runTransaction(async tx => {
      const doc = await tx.get(incidentRef);

      if (!doc.exists) {
        throw new Error('INCIDENT_NOT_FOUND');
      }

      tx.update(incidentRef, {
        status,
        updatedAt: new Date().toISOString()
      });

      const logRef = db().collection('auditLogs').doc();

      tx.set(logRef, {
        incidentId,
        action: `Status changed to ${status}`,
        note: String(body.note || ''),
        createdAt: new Date().toISOString()
      });
    });

    return send(req, res, 200, {
      ok: true,
      incidentId,
      status
    });
  } catch (error) {
    if (error.message === 'INCIDENT_NOT_FOUND') {
      return send(req, res, 404, { error: 'Incident not found' });
    }

    console.error('recovery error', error);
    return send(req, res, 500, {
      error: 'Unable to update incident'
    });
  }
};
