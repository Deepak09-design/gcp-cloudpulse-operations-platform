variable "project_id" {
  description = "Existing Google Cloud project ID"
  type        = string
}
variable "region" {
  description = "GCP region"
  type        = string
  default     = "us-central1"
}
variable "name_prefix" {
  description = "Prefix for CloudPulse resources"
  type        = string
  default     = "cloudpulse"
}
