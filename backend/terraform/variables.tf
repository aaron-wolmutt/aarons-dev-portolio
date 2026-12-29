variable "rg_name" {
  description = "Dev portfolio resource group name"
  type        = string
}

variable "location" {
  description = "Azure region for resources"
  type        = string
  default     = "Central US"
}

variable "fastapi_image" {
  description = "Public Linux/amd64 FastAPI image with a version tag or digest."
  type        = string
}

variable "entra_client_id" {
  description = "Application (client) ID of the API's single-tenant Microsoft Entra registration."
  type        = string

  validation {
    condition     = can(regex("(?i)^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$", var.entra_client_id))
    error_message = "Provide the API application's client ID as a UUID."
  }
}

variable "external_ingress" {
  description = "Enable internet access after Easy Auth has been provisioned."
  type        = bool
  default     = false
}
