locals {
  required_services = toset([
    "cloudfunctions.googleapis.com",
    "cloudbuild.googleapis.com",
    "artifactregistry.googleapis.com",
    "run.googleapis.com",
    "eventarc.googleapis.com",
    "pubsub.googleapis.com",
    "firestore.googleapis.com",
    "storage.googleapis.com",
    "iam.googleapis.com",
    "logging.googleapis.com",
    "monitoring.googleapis.com",
    "cloudscheduler.googleapis.com"
  ])
}

resource "google_project_service" "apis" {
  for_each           = local.required_services
  project            = var.project_id
  service            = each.value
  disable_on_destroy = false
}

resource "google_firestore_database" "cloudpulse" {
  project         = var.project_id
  name            = "(default)"
  location_id     = "nam5"
  type            = "FIRESTORE_NATIVE"
  depends_on      = [google_project_service.apis]
  deletion_policy = "ABANDON"
}

resource "google_pubsub_topic" "incidents" {
  name       = "${var.name_prefix}-incident-events"
  project    = var.project_id
  depends_on = [google_project_service.apis]
}

resource "google_service_account" "functions" {
  account_id   = "${var.name_prefix}-functions"
  display_name = "CloudPulse Cloud Functions"
  project      = var.project_id
  depends_on   = [google_project_service.apis]
}

resource "google_project_iam_member" "datastore" {
  project = var.project_id
  role    = "roles/datastore.user"
  member  = "serviceAccount:${google_service_account.functions.email}"
}

resource "google_pubsub_topic_iam_member" "publisher" {
  project = var.project_id
  topic   = google_pubsub_topic.incidents.name
  role    = "roles/pubsub.publisher"
  member  = "serviceAccount:${google_service_account.functions.email}"
}

resource "google_storage_bucket" "deployments" {
  name                        = "${var.project_id}-${var.name_prefix}-deploy"
  project                     = var.project_id
  location                    = var.region
  uniform_bucket_level_access = true
  force_destroy               = false
}
