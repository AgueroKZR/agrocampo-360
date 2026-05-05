import { describe, expect, it } from "vitest";
import { budget, customers, productZonePermissions, products, sales, users } from "@/data/seed";
import { commercialCompliance, sumBudget } from "@/lib/calculations";
import { filterBudgetForUser, filterCustomersForUser, filterSalesForUser, getAuthorizedProductsForUser, getVisibleZoneIds } from "@/lib/permissions";

const admin = users.find((user) => user.email === "admin@agrocampo.com.pa")!;
const supervisor = users.find((user) => user.email === "supervisor@agrocampo.com.pa")!;
const seller701 = users.find((user) => user.email === "701@agrocampo.com.pa")!;

describe("reglas comerciales Agrocampo 360", () => {
  it("zona 700 no participa en presupuesto", () => {
    expect(budget.some((row) => row.zoneId === "700")).toBe(false);
    expect(sumBudget([...budget, { ...budget[0], zoneId: "700", budgetValue: 999999 }])).toBe(sumBudget(budget));
  });

  it("vendedor 701 solo ve zona 701", () => {
    expect(new Set(filterSalesForUser(sales, seller701).map((row) => row.zoneId))).toEqual(new Set(["701"]));
  });

  it("vendedor solo ve productos autorizados", () => {
    const visibleProducts = getAuthorizedProductsForUser(products, productZonePermissions, seller701);
    const allowed = new Set(productZonePermissions.filter((row) => row.zoneId === "701").map((row) => row.productId));
    expect(visibleProducts.every((product) => allowed.has(product.id))).toBe(true);
  });

  it("vendedor solo ve clientes de su zona", () => {
    expect(filterCustomersForUser(customers, seller701).every((customer) => customer.zoneId === "701")).toBe(true);
  });

  it("administrador ve todo", () => {
    expect(getVisibleZoneIds(admin)).toEqual(["700", "701", "702", "703", "704", "705", "706", "707", "708"]);
    expect(filterSalesForUser(sales, admin).length).toBe(sales.length);
  });

  it("supervisor ve zonas comerciales y lectura de zona 700", () => {
    expect(getVisibleZoneIds(supervisor)).toEqual(["701", "702", "703", "704", "705", "706", "707", "708", "700"]);
  });

  it("cumplimiento comercial excluye zona 700", () => {
    const base = commercialCompliance(sales, budget, 2026);
    const inflatedInternalSales = [...sales, { ...sales[0], zoneId: "700", year: 2026, salesValue: 999999999 }];
    expect(commercialCompliance(inflatedInternalSales, budget, 2026)).toBe(base);
  });

  it("zona 700 no aparece en presupuesto visible de supervisor", () => {
    expect(filterBudgetForUser(budget, supervisor).some((row) => row.zoneId === "700")).toBe(false);
  });
});
