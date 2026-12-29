resource "azurerm_resource_group" "dev_portfolio_rg" {
  location = var.location
  name     = var.rg_name
}

resource "azurerm_container_app_environment" "portfolio" {
  name                = "dev-portfolio-env"
  resource_group_name = azurerm_resource_group.dev_portfolio_rg.name
  location            = azurerm_resource_group.dev_portfolio_rg.location

  workload_profile {
    name                  = "Consumption"
    workload_profile_type = "Consumption"
  }
}

resource "azurerm_container_app" "fastapi" {
  name                         = "dev-portfolio-api"
  resource_group_name          = azurerm_resource_group.dev_portfolio_rg.name
  container_app_environment_id = azurerm_container_app_environment.portfolio.id
  workload_profile_name        = "Consumption"
  revision_mode                = "Single"

  template {
    min_replicas = 0
    max_replicas = 2

    container {
      name   = "fastapi"
      image  = var.fastapi_image
      cpu    = 0.25
      memory = "0.5Gi"
    }
  }

  ingress {
    external_enabled           = var.external_ingress
    allow_insecure_connections = false
    target_port                = 8000

    traffic_weight {
      latest_revision = true
      percentage      = 100
    }
  }
}

data "azurerm_client_config" "current" {}

# AzureRM does not expose Container Apps Easy Auth as a native resource.
resource "azapi_resource" "fastapi_auth" {
  type      = "Microsoft.App/containerApps/authConfigs@2025-07-01"
  name      = "current"
  parent_id = azurerm_container_app.fastapi.id

  body = {
    properties = {
      platform = { enabled = true }
      globalValidation = {
        unauthenticatedClientAction = "Return401"
      }
      identityProviders = {
        azureActiveDirectory = {
          enabled = true
          registration = {
            clientId     = var.entra_client_id
            openIdIssuer = "https://login.microsoftonline.com/${data.azurerm_client_config.current.tenant_id}/v2.0"
          }
          validation = {
            allowedAudiences = [var.entra_client_id]
          }
        }
      }
    }
  }
}

output "fastapi_url" {
  description = "Stable HTTPS endpoint for the FastAPI app."
  value       = "https://${azurerm_container_app.fastapi.ingress[0].fqdn}"
}
