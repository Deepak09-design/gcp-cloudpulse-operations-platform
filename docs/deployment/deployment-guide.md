# Deployment guide

1. Confirm the correct GCP project and active account.
2. Confirm permissions to enable APIs, create service accounts, grant IAM roles,
   create Firestore, create Pub/Sub resources, and deploy Cloud Functions Gen 2.
3. Run Terraform `init`, `validate`, and `plan`.
4. Review all planned resources and possible costs.
5. Apply Terraform only after approval and successful permission checks.
6. Deploy functions using `bash scripts/deploy-functions.sh PROJECT_ID us-central1`.
7. Configure frontend API URLs and authentication before production exposure.

Do not make the functions publicly invokable unless you have intentionally designed and
secured the API. The sample deploy script uses `--no-allow-unauthenticated`.
