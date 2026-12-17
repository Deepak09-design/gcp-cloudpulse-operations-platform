# CloudPulse — Intelligent Cloud Operations Platform

CloudPulse is a serverless cloud-operations dashboard for monitoring application health,
detecting incidents, tracking alerts, and recording recovery actions.

## Architecture

- **Frontend:** React + Vite dashboard. Runs in demo mode locally using realistic sample data.
- **Backend:** Google Cloud Functions (2nd gen), Node.js 22.
- **Data:** Firestore (`metrics`, `incidents`, `alerts`, `auditLogs` collections).
- **Events:** Pub/Sub topic for incident events.
- **Scheduling:** Cloud Scheduler API is enabled for future scheduled monitoring; no Scheduler job is provisioned yet.
- **Infrastructure:** Terraform provisions required APIs, Firestore, Pub/Sub, service accounts,
  and a deployment bucket.
- **CI/CD:** GitHub Actions workflow templates are included.

> The frontend works locally in demo mode without GCP credentials or cloud resources.
> Cloud deployment requires a valid GCP account with permission to enable APIs, create
> service accounts, deploy Cloud Functions, and configure IAM. Your current lab account
> previously showed restricted IAM access, so verify permissions before applying Terraform.

## Project layout

```text
cloudpulse-project/
├── frontend/
├── backend/
├── terraform/
├── scripts/
├── .github/workflows/
├── docs/
├── .env.example
└── README.md
```

## 1. Local frontend

Requirements: Node.js 22 or later and npm.

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open the Vite URL printed in the terminal (normally http://localhost:5173).
The app defaults to demo mode and does not call GCP.

## 2. Local backend checks

```bash
cd backend
npm install
npm test
```

The Cloud Functions are deployed individually. Each function exports a named handler
and uses `@google-cloud/firestore` and `@google-cloud/pubsub`.

## 3. Configure GCP

Set the project and region:

```bash
gcloud config set project YOUR_PROJECT_ID
gcloud config set compute/region us-central1
gcloud auth list
gcloud projects describe YOUR_PROJECT_ID
```

Check that your account can perform the required operations before provisioning.
Do not grant broad `Owner` or `Editor` roles as a workaround.

## 4. Terraform

```bash
cd terraform
cp terraform.tfvars.example terraform.tfvars
# Edit terraform.tfvars and set project_id.
terraform init
terraform validate
terraform plan
```

Only run `terraform apply` after reviewing the plan and confirming your lab permissions
and any potential charges. Terraform creates APIs, a Firestore database, Pub/Sub, service
accounts, and a Cloud Storage deployment bucket.

## 5. Deploy backend functions

After Terraform succeeds:

```bash
cd ..
bash scripts/deploy-functions.sh YOUR_PROJECT_ID us-central1
```

The script deploys the four functions from `backend/`. It expects the APIs and service
accounts to exist and uses the default application credentials of the active gcloud account.

## 6. Frontend configuration

The deployment script creates private function endpoints. Copying their URLs into `frontend/.env` is not sufficient by itself: browser-to-function authentication and CORS must also be configured before switching out of demo mode.

```env
VITE_DEMO_MODE=false
VITE_METRICS_API_URL=https://...
VITE_INCIDENTS_API_URL=https://...
VITE_ALERTS_API_URL=https://...
VITE_RECOVERY_API_URL=https://...
```

For production, implement an authenticated API access pattern, configure CORS for the exact frontend origin, and restrict function invocation appropriately. The current frontend does not yet implement Google Cloud authentication.
This starter deliberately does not make the endpoints public by default.

## Security notes

- Never commit `.env`, service-account JSON keys, Terraform state, or `terraform.tfvars`.
- Prefer Workload Identity Federation for GitHub Actions; avoid long-lived service-account keys.
- Add authentication/authorization before exposing operational data publicly.
- Demo metrics are simulated and must not be represented as real infrastructure telemetry.
