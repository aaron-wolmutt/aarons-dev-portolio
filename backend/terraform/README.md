# Local Terraform development on Ubuntu (WSL)

Run these commands in **Ubuntu WSL from the repository root**. Install Terraform
and the Azure CLI inside Ubuntu so Terraform can use your Azure CLI session.
You can use your own Azure account; no service principal or Key Vault is needed.

The configuration in [main.tf](./main.tf) manages the `dev-portfolio-rg`
resource group in Central US. Your account needs permission to create resource
groups in the target subscription (for example, Contributor at subscription scope).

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

## 3. Initialize, validate, and preview changes

`-chdir` tells Terraform to use this directory without changing your shell's
working directory. Place it before the Terraform subcommand.

```bash
terraform -chdir=backend/terraform init
terraform -chdir=backend/terraform fmt -check
terraform -chdir=backend/terraform validate
terraform -chdir=backend/terraform plan
```

If the formatting check lists files, run `terraform -chdir=backend/terraform fmt`
to format them.

## 4. Apply changes

```bash
terraform -chdir=backend/terraform apply
```

Review the new plan shown by `apply` and enter `yes` only if the changes match
what you intend to deploy.

Terraform stores state locally in this directory. Keep the state file safe
and out of Git. Commit the provider lock file (`.terraform.lock.hcl`).

I will eventually set up a remote backend for this terraform state