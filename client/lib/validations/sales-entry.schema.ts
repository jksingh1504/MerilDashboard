import { z } from "zod";

const optionalSelectValue = z.string().optional();
const productSelections = z.array(z.string());

export const PRODUCT_FIELD_NAMES = [
  "product1",
  "product2",
  "product3",
  "product4",
  "product5",
  "product6",
  "product7",
  "product8",
  "product9",
  "product10",
] as const;

export const PRODUCT_SLOTS = PRODUCT_FIELD_NAMES.map(
  (_, index) => `Product ${index + 1}`,
);

export const salesEntrySchema = z.object({
  surgeryDate: z.string().min(1, "Sale date is required"),
  surgeryType: z.enum(["TKR", "THR"], {
    message: "Select a sale type",
  }),
  area: z.string().min(1, "Area is required"),
  surgeon: optionalSelectValue,
  hospital: optionalSelectValue,
  assistedBy: optionalSelectValue,
  distributor: optionalSelectValue,
  manager: optionalSelectValue,
  brand: optionalSelectValue,
  product1: productSelections,
  product2: productSelections,
  product3: productSelections,
  product4: productSelections,
  product5: productSelections,
  product6: productSelections,
  product7: productSelections,
  product8: productSelections,
  product9: productSelections,
  product10: productSelections,
});

export type SalesEntryFormValues = z.infer<typeof salesEntrySchema>;

export function toSalesEntryPayload(values: SalesEntryFormValues) {
  const products = PRODUCT_FIELD_NAMES.flatMap((fieldName, index) => {
    const entries = (values[fieldName] ?? [])
      .map((value) => value.trim())
      .filter(Boolean)
      .map((value) => ({ value }));

    if (entries.length === 0) {
      return [];
    }

    return [{ slot: PRODUCT_SLOTS[index], entries }];
  });

  return {
    surgeryDate: values.surgeryDate,
    surgeryType: values.surgeryType,
    area: values.area,
    surgeon: values.surgeon?.trim() || undefined,
    hospital: values.hospital?.trim() || undefined,
    assistedBy: values.assistedBy?.trim() || undefined,
    distributor: values.distributor?.trim() || undefined,
    manager: values.manager?.trim() || undefined,
    brand: values.brand?.trim() || undefined,
    products,
  };
}

export function getDefaultSalesEntryValues(): SalesEntryFormValues {
  return {
    surgeryDate: "",
    surgeryType: "TKR",
    area: "",
    surgeon: "",
    hospital: "",
    assistedBy: "",
    distributor: "",
    manager: "",
    brand: "",
    product1: [],
    product2: [],
    product3: [],
    product4: [],
    product5: [],
    product6: [],
    product7: [],
    product8: [],
    product9: [],
    product10: [],
  };
}
