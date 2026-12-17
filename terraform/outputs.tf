output "project_id" { value = var.project_id }
output "region" { value = var.region }
output "incident_topic" { value = google_pubsub_topic.incidents.name }
output "function_service_account" { value = google_service_account.functions.email }
output "deployment_bucket" { value = google_storage_bucket.deployments.name }
