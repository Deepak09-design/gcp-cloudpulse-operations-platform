'use strict';

const { db, bus } = require('../../shared/clients');
const { send, parseBody } = require('../../shared/http');

exports.incidents = async (req, res) => {
  if (req.method === 'OPTIONS') return send(req, res, 204, {});
  if (!['GET', 'POST'].includes(req.method)) {
    return send(req, res, 405, { error: 'Use GET or POST' });
  }

  try {
    if (req.method === 'POST') {
      const body = parseBody(req);
      const title = String(body.title || '').trim();

      if (!title) {
        return send(req, res, 400, { error: 'title is required' });
      }

      const incident = {
        title,
        service: String(body.service || 'Unknown service'),
        severity: ['Low', 'Medium', 'High', 'Critical'].includes(body.severity)
          ? body.severity
          : 'Medium',
        status: 'Open',
        description: String(body.description || ''),
        createdAt: new Date().toISOString()
      };

      const ref = await db().collection('incidents').add(incident);
      const event = { id: ref.id, ...incident };
      const topic = process.env.INCIDENT_TOPIC;

      if (topic) {
        await bus().topic(topic).publishMessage({ json: event });
      }

      return send(req, res, 201, {
        incident: { id: ref.id, ...incident }
      });
    }

    const snapshot = await db()
      .collection('incidents')
      .orderBy('createdAt', 'desc')
      .limit(100)
      .get();

    return send(req, res, 200, {
      incidents: snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }))
    });
  } catch (error) {
    console.error('incidents error', error);
    return send(req, res, 500, {
      error: 'Unable to process incidents'
    });
  }
};
