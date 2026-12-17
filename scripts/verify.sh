#!/usr/bin/env bash
set -euo pipefail
echo "=== Node ==="
node --version
npm --version
echo "=== Terraform ==="
terraform version
echo "=== GCP account/project ==="
gcloud auth list
gcloud config get-value project
echo "=== Frontend build ==="
(cd frontend && npm install && npm run build)
echo "=== Backend checks ==="
(cd backend && npm install && npm run check && npm test)
echo "Verification completed."
