import customerRows from "@/data/normalized/customers.json";
import type { Customer } from "@/types/customer";

export const customers = customerRows as Customer[];
