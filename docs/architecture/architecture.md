# CloudPulse architecture

## Request flow

1. The React dashboard requests metrics, incidents, and alerts.
2. HTTP Cloud Functions validate requests and read/write Firestore.
3. New incidents can publish an event to the `cloudpulse-incident-events` Pub/Sub topic.
4. Recovery actions update incident status and append an audit log record.
5. Cloud Logging and Cloud Monitoring provide operational visibility for deployed functions.

## Data collections

- `metrics`: CPU, memory, latency, error count, service, recordedAt.
- `incidents`: title, service, severity, status, description, createdAt, updatedAt.
- `alerts`: alert details and acknowledgement state.
- `auditLogs`: incidentId, action, note, createdAt.

## Important limitation

The included dashboard demo metrics are generated sample data. This starter does not collect
real VM, GKE, or production application telemetry. Integrate Cloud Monitoring metric queries
or an authenticated telemetry agent before using it for real infrastructure monitoring.
