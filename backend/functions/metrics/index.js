'use strict';

const { db } = require('../../shared/clients');
const { send } = require('../../shared/http');
const { sampleMetrics } = require('../../shared/sample');

exports.metrics = async (req, res) => {
  if (req.method === 'OPTIONS') return send(req, res, 204, {});
  if (!['GET', 'POST'].includes(req.method)) {
    return send(req, res, 405, { error: 'Use GET or POST' });
  }

  try {
    if (req.method === 'POST') {
      const body = req.body || {};
      const metric = {
        cpu: Number(body.cpu),
        memory: Number(body.memory),
        latency: Number(body.latency),
        errors: Number(body.errors || 0),
        service: String(body.service || 'cloudpulse-demo'),
        recordedAt: new Date().toISOString()
      };

      for (const key of ['cpu', 'memory', 'latency', 'errors']) {
        if (!Number.isFinite(metric[key]) || metric[key] < 0) {
          return send(req, res, 400, { error: `Invalid ${key}` });
        }
      }

      const ref = await db().collection('metrics').add(metric);
      return send(req, res, 201, { id: ref.id, metric });
    }

    const snapshot = await db()
      .collection('metrics')
      .orderBy('recordedAt', 'desc')
      .limit(100)
      .get();

    const metrics = snapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() }))
      .reverse();

    return send(req, res, 200, {
      metrics: metrics.length ? metrics : sampleMetrics()
    });
  } catch (error) {
    console.error('metrics error', error);
    return send(req, res, 500, {
      error: 'Unable to read or write metrics'
    });
  }
};
