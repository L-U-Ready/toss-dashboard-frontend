import { api } from "../api";

export type AssetAction = "receive" | "setup-complete";

export type AssetUpdateResult = {
  assetCode: string;
  success: boolean;
  error?: unknown;
};

function buildEndpoint(assetCode: string, action: AssetAction) {
  const encoded = encodeURIComponent(assetCode);
  switch (action) {
    case "receive":
      return `assets/${encoded}/receive`;
    case "setup-complete":
      return `assets/${encoded}/setup-complete`;
    default:
      return `assets/${encoded}/${action}`;
  }
}

export async function updateAssetStatus(assetCode: string, action: AssetAction) {
  await api.post(buildEndpoint(assetCode, action));
}

export async function bulkUpdateAssetStatus(action: AssetAction, assetCodes: string[]): Promise<AssetUpdateResult[]> {
  const uniqueCodes = Array.from(new Set(assetCodes.map(code => code.trim()).filter(Boolean)));
  const results: AssetUpdateResult[] = [];

  for (const code of uniqueCodes) {
    try {
      await updateAssetStatus(code, action);
      results.push({ assetCode: code, success: true });
    } catch (error) {
      results.push({ assetCode: code, success: false, error });
    }
  }

  return results;
}
