import { z } from "zod";

const optionalSelectValue = z.string().optional();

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
  product1: optionalSelectValue,
  product2: optionalSelectValue,
  product3: optionalSelectValue,
  product4: optionalSelectValue,
  product5: optionalSelectValue,
  product6: optionalSelectValue,
  product7: optionalSelectValue,
  product8: optionalSelectValue,
  product9: optionalSelectValue,
  product10: optionalSelectValue,
});

export type SalesEntryFormValues = z.infer<typeof salesEntrySchema>;

export function toSalesEntryPayload(values: SalesEntryFormValues) {
  const products = [
    values.product1,
    values.product2,
    values.product3,
    values.product4,
    values.product5,
    values.product6,
    values.product7,
    values.product8,
    values.product9,
    values.product10,
  ]
    .map((value) => value?.trim() ?? "")
    .filter(Boolean);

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
    product1: "",
    product2: "",
    product3: "",
    product4: "",
    product5: "",
    product6: "",
    product7: "",
    product8: "",
    product9: "",
    product10: "",
  };
}
