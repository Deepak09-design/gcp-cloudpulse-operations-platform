#!/usr/bin/env bash
set -euo pipefail

PROJECT_ID="${1:?Usage: bash scripts/deploy-functions.sh PROJECT_ID [REGION]}"
REGION="${2:-us-central1}"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BACKEND="$ROOT/backend"
SA="cloudpulse-functions@${PROJECT_ID}.iam.gserviceaccount.com"
TOPIC="cloudpulse-incident-events"

gcloud config set project "$PROJECT_ID"

deploy_one() {
  local name="$1"
  local entry="$2"

  echo "Deploying ${name}..."

  gcloud functions deploy "$name" \
    --gen2 \
    --project "$PROJECT_ID" \
    --region "$REGION" \
    --runtime nodejs22 \
    --source "$BACKEND" \
    --entry-point "$entry" \
    --trigger-http \
    --service-account "$SA" \
    --set-env-vars "INCIDENT_TOPIC=${TOPIC}" \
    --no-allow-unauthenticated
}

deploy_one cloudpulse-metrics metrics
deploy_one cloudpulse-incidents incidents
deploy_one cloudpulse-alerts alerts
deploy_one cloudpulse-recovery recovery
deploy_one cloudpulse-settings settings

echo "Deployment complete. Function URLs:"
gcloud functions list --gen2 --regions "$REGION" --filter="name:cloudpulse-" \
  --format="table(name,serviceConfig.uri,state)"
