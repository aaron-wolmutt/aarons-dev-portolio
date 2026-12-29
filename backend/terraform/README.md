# Local Terraform development on Ubuntu (WSL)

Run these commands in **Ubuntu WSL from the repository root**. Install Terraform
and the Azure CLI inside Ubuntu so Terraform can use your Azure CLI session.
You can use your own Azure account; no service principal or Key Vault is needed.

The configuration in [main.tf](./main.tf) manages the `dev-portfolio-rg`
resource group, a Consumption environment, and the FastAPI Container App in
Central US. The app scales from zero to two replicas. Logs are streamed without
a Log Analytics workspace. Your account needs permission to create these
resources (for example, Contributor at subscription scope).

## 1. Sign in to Azure

**You must use device-code login for local Terraform development in this project.**

```bash
az login --use-device-code
```

Open the URL printed in the terminal in your Windows browser, enter the code,
and sign in. Return to WSL once authentication finishes.

## 2. Select and verify the subscription

```bash
az account list --output table
```

If the intended subscription isn't the default, replace the placeholder below
with its name or ID:

```bash
az account set --subscription "<subscription-name-or-id>"
```

Verify the active subscription and export its ID for the
[AzureRM provider](./providers.tf):

```bash
az account show --query '{Name:name,SubscriptionId:id}' --output table
export ARM_SUBSCRIPTION_ID="$(az account show --query id --output tsv)"
```

Repeat the export in each new shell and whenever you switch subscriptions.

If this subscription hasn't used Container Apps before, register its resource
provider:

```bash
az provider register --namespace Microsoft.App --wait
```

## 3. Publish the API image and configure Entra

Terraform deploys an existing image; it doesn't build or push one. Use a public
Linux/amd64 image so Azure can pull it without registry credentials. For
example, with Docker running in WSL and a public Docker Hub repository:

```bash
docker login
image="YOUR_DOCKERHUB_USERNAME/dev-portfolio-api:v1"
docker build --platform linux/amd64 -t "$image" backend/fast-api
docker push "$image"
```

Replace the username first. The [Dockerfile](../fast-api/Dockerfile) runs
Uvicorn on port 8000. The image contents will be public, including the source
code. Don't include secrets. Use a new image tag or digest for each release.

In **Microsoft Entra ID → App registrations**, create or select a single-tenant
API registration in your subscription's tenant. Set `api.requestedAccessTokenVersion`
to `2` in its manifest. Under **Expose an API**, add a delegated scope such as
`access_as_user` and grant your calling client access to that scope.

Add these values to [terraform.tfvars](./terraform.tfvars), replacing both
placeholders. Use the API's **Application (client) ID**, not the frontend ID
or a secret. Easy Auth validates bearer tokens; no Key Vault is needed.

```hcl
fastapi_image   = "YOUR_DOCKERHUB_USERNAME/dev-portfolio-api:v1"
entra_client_id = "YOUR_API_APPLICATION_CLIENT_ID"
```

## 4. Initialize, validate, and preview changes

`-chdir` tells Terraform to use this directory without changing your shell's
working directory. Place it before the Terraform subcommand.

```bash
terraform -chdir=backend/terraform init
terraform -chdir=backend/terraform fmt -check -recursive
terraform -chdir=backend/terraform validate
terraform -chdir=backend/terraform test
terraform -chdir=backend/terraform plan
```

If the formatting check lists files, run `terraform -chdir=backend/terraform fmt`
to format them.

## 5. Apply with internal ingress first

Leave `external_ingress` at its default of `false` on initial creation or
replacement. Azure creates the app before its Easy Auth child resource, so
this keeps the API off the public internet during setup.

```bash
terraform -chdir=backend/terraform apply
```

Review the new plan shown by `apply` and enter `yes` only if the changes match
what you intend to deploy.

## 6. Enable public HTTPS access if needed

After the first apply succeeds, verify that **Authentication** on the Container
App requires Microsoft Entra sign-in. Add `external_ingress = true` to
[terraform.tfvars](./terraform.tfvars), then run:

```bash
terraform -chdir=backend/terraform plan
terraform -chdir=backend/terraform apply
api_url="$(terraform -chdir=backend/terraform output -raw fastapi_url)"
curl -i "$api_url/"
```

Expect HTTP 401 without credentials. With a valid Entra v2 access token for
this API in `ACCESS_TOKEN`, the following should return HTTP 200 and the
FastAPI greeting:

```bash
curl -i -H "Authorization: Bearer $ACCESS_TOKEN" "$api_url/"
```

Easy Auth protects **all** routes, including `/` and `/docs`. It does not
limit access to you personally. Check roles or scopes before adding privileged
operations.

## Terraform state

Terraform stores state locally in this directory. Keep the state file safe
and out of Git. Commit the provider lock file (`.terraform.lock.hcl`).

I will eventually set up a remote backend for this terraform state
