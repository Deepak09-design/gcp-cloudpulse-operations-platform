# Testing guide

## Frontend
Run `cd frontend && npm install && npm run dev`.
The app should show the CloudPulse dashboard with a DEMO DATA indicator.

## Backend
Run `cd backend && npm install && npm run check && npm test`.

## Terraform
Run `cd terraform && terraform init && terraform validate && terraform plan`.
Do not apply until IAM access and costs are understood.

## Manual cloud verification
After deployment, inspect Cloud Functions Gen 2, Firestore, Pub/Sub, Cloud Logging,
and the function service account in the Google Cloud Console.
