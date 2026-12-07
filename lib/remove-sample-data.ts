import type { AppData } from "./types";

const sampleCompanyIds = new Set(["e-savon", "e-sahel", "e-horizon"]);
const sampleEmployeeIds = new Set([
  "p-fatou",
  "p-ibrahim",
  "p-aissata",
  "p-moussa",
  "p-seydou",
  "p-mariam",
  "p-ousmane",
]);
const samplePaymentIds = new Set(["pay-1", "pay-2", "pay-3", "pay-4", "pay-5"]);
const sampleAdjustmentIds = new Set(["aj-1", "aj-2", "aj-3"]);

export function removeSampleData(data: AppData): AppData {
  return {
    users: data.users.filter(
      (user) =>
        user.id !== "u-demo" &&
        user.id !== "u-super-admin" &&
        user.email.toLowerCase() !== "demo@solde.app",
    ),
    entreprises: data.entreprises.filter((item) => !sampleCompanyIds.has(item.id)),
    employes: data.employes.filter(
      (item) => !sampleEmployeeIds.has(item.id) && !sampleCompanyIds.has(item.entrepriseId),
    ),
    paiements: data.paiements.filter(
      (item) => !samplePaymentIds.has(item.id) && !sampleCompanyIds.has(item.entrepriseId),
    ),
    ajustements: data.ajustements.filter(
      (item) => !sampleAdjustmentIds.has(item.id) && !sampleCompanyIds.has(item.entrepriseId),
    ),
  };
}

export function emptyAppData(): AppData {
  return {
    users: [],
    entreprises: [],
    employes: [],
    paiements: [],
    ajustements: [],
  };
}
