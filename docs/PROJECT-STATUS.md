# CloudPulse Project Status

## Project
CloudPulse - Secure Full-Stack Serverless Cloud Operations
and Intelligent Incident Management Platform.

GitHub:
https://github.com/Deepak09-design/gcp-cloudpulse-operations-platform

GCP Project: playground-s-11-83d84c4c
Region: us-central1
Firestore location: nam5

## Completed Locally

- React + Vite dashboard.
- Overview, Monitoring, Incidents, Alerts and Settings pages.
- CPU, memory, latency and error charts.
- Incident management and alert acknowledgement.
- Browser-persistent monitoring thresholds.
- Frontend threshold-based alert evaluation.
- Production JavaScript bundle splitting.
- Five backend Cloud Functions implemented:
  metrics, incidents, alerts, recovery and settings.
- Firestore settings API implemented locally.
- Backend syntax checks passed.
- Backend tests: 13/13 passed.
- Frontend production build passed.
- Terraform validation passed.

## GCP Infrastructure Created

- Firestore Native database: (default), location nam5.
- Required APIs from Terraform bootstrap plan.
- CloudPulse Functions service account.
- Pub/Sub topic: cloudpulse-incident-events.
- Pub/Sub publisher IAM binding.
- Cloud Storage deployment bucket:
  playground-s-11-83d84c4c-cloudpulse-deploy.

## Current GCP Blocker

Terraform failed to assign:

roles/datastore.user

to the CloudPulse Functions service account.

Error:
403 Policy update access denied.

Missing permission:
resourcemanager.projects.setIamPolicy

The Pluralsight GCP sandbox restricts project IAM policy updates.

The Firestore database, service account, Pub/Sub topic,
publisher binding and storage bucket were successfully created.

No Cloud Functions have been deployed yet.

## Pending Work

1. Resolve Firestore IAM access with the lab administrator
   or use an authorized GCP environment.
2. Reconcile Terraform state and apply the missing IAM binding.
3. Deploy the five Cloud Functions Gen 2.
4. Configure authenticated frontend-to-backend access.
5. Connect workspace settings to Firestore.
6. Integrate real Google Cloud Monitoring metrics.
7. Complete Pub/Sub event processing.
8. Implement authentication and role-based access.
9. Perform final integration testing.

## Important Notes

- Keep frontend demo mode enabled until authenticated API
  integration is ready.
- Do not destroy or recreate existing GCP resources.
- Do not commit credentials, .env files, Terraform state
  files or Terraform plan files.
- Do not use broad Editor permissions as a production workaround.
