#!/usr/bin/env bash
# UX Estimation Engine — Azure Function deployment script
# Run after: az login
# Usage: bash deploy.sh

set -e

# ─── Configuration ────────────────────────────────────────────────────────────
RESOURCE_GROUP="ux-estimation-rg"
LOCATION="eastus"
STORAGE_ACCOUNT="uxestimationstorage"   # must be globally unique, lowercase, 3-24 chars
FUNCTION_APP="ux-estimation-api"        # must be globally unique
# ──────────────────────────────────────────────────────────────────────────────

echo ""
echo "UX Estimation Engine — Azure Function Deployment"
echo "================================================="
echo "Resource Group : $RESOURCE_GROUP"
echo "Function App   : $FUNCTION_APP"
echo "Location       : $LOCATION"
echo ""

# 1. Build TypeScript
echo "[1/6] Building TypeScript..."
npm run build
echo "      ✓ Build complete"

# 2. Create resource group
echo "[2/6] Creating resource group..."
az group create \
  --name "$RESOURCE_GROUP" \
  --location "$LOCATION" \
  --output none
echo "      ✓ Resource group ready"

# 3. Create storage account (required by Azure Functions)
echo "[3/6] Creating storage account..."
az storage account create \
  --name "$STORAGE_ACCOUNT" \
  --location "$LOCATION" \
  --resource-group "$RESOURCE_GROUP" \
  --sku Standard_LRS \
  --output none
echo "      ✓ Storage account ready"

# 4. Create the Function App (Node 18, consumption plan)
echo "[4/6] Creating Function App..."
az functionapp create \
  --resource-group "$RESOURCE_GROUP" \
  --consumption-plan-location "$LOCATION" \
  --runtime node \
  --runtime-version 18 \
  --functions-version 4 \
  --name "$FUNCTION_APP" \
  --storage-account "$STORAGE_ACCOUNT" \
  --output none
echo "      ✓ Function App ready"

# 5. Configure entry point for v4 programming model
echo "[5/6] Configuring runtime settings..."
az functionapp config appsettings set \
  --name "$FUNCTION_APP" \
  --resource-group "$RESOURCE_GROUP" \
  --settings \
    "WEBSITE_RUN_FROM_PACKAGE=1" \
    "SCM_DO_BUILD_DURING_DEPLOYMENT=false" \
  --output none
echo "      ✓ Settings applied"

# 6. Deploy
echo "[6/6] Deploying to Azure..."
func azure functionapp publish "$FUNCTION_APP" --typescript
echo "      ✓ Deployed"

# Print the function URL
echo ""
echo "================================================="
HOST_NAME=$(az functionapp show \
  --name "$FUNCTION_APP" \
  --resource-group "$RESOURCE_GROUP" \
  --query defaultHostName \
  --output tsv)
FUNCTION_URL="https://$HOST_NAME/api"
echo "Function URL: $FUNCTION_URL"
echo ""
echo "Next steps:"
echo "  1. Replace YOUR_FUNCTION_APP.azurewebsites.net in:"
echo "       copilot-agent/openapi.json  (servers.url)"
echo "       copilot-agent/manifest.json (validDomains)"
echo "  2. Run: sed -i \"s|YOUR_FUNCTION_APP.azurewebsites.net|$HOST_NAME|g\" copilot-agent/openapi.json copilot-agent/manifest.json"
echo "  3. Upload copilot-agent/manifest.json to Teams Developer Portal"
echo ""
echo "Test your endpoints:"
echo "  curl $FUNCTION_URL/templates"
echo "  curl -X POST $FUNCTION_URL/estimate -H 'Content-Type: application/json' \\"
echo "       -d '{\"templateId\":\"ux-feature-design\",\"availableSprintDays\":10}'"
