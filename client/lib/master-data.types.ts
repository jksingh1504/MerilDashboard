export type MasterDataArea = {
  name: string;
  location: string;
};

export type MasterDataFinancialYear = {
  code: string;
  label: string;
};

export type MasterDataProductEntry = {
  value: string;
};

export type MasterDataProductSlot = {
  slot: string;
  entries: MasterDataProductEntry[];
};

export type MasterDataDocument = {
  key: string;
  financialYears: MasterDataFinancialYear[];
  quarters: string[];
  surgeryTypes: string[];
  areas: MasterDataArea[];
  surgeons: string[];
  hospitals: string[];
  distributors: string[];
  managers: string[];
  assistedBy: string[];
  brands: string[];
  products: MasterDataProductSlot[];
};

export type MasterDataCategoryKind =
  | "string"
  | "area"
  | "financialYear"
  | "productSlot";

export type MasterDataCategoryId = keyof Pick<
  MasterDataDocument,
  | "surgeons"
  | "hospitals"
  | "areas"
  | "distributors"
  | "managers"
  | "assistedBy"
  | "brands"
  | "products"
  | "financialYears"
  | "quarters"
>;

export type MasterDataCategory = {
  id: MasterDataCategoryId;
  label: string;
  description: string;
  kind: MasterDataCategoryKind;
  allowCreate?: boolean;
};

export type MasterDataStringValue = string;
export type MasterDataEntryValue =
  | MasterDataStringValue
  | MasterDataArea
  | MasterDataFinancialYear
  | MasterDataProductSlot;

export type MasterDataChangeMode = "create" | "delete";

export type MasterDataPendingChange = {
  categoryId: MasterDataCategoryId;
  mode: MasterDataChangeMode;
  next: MasterDataEntryValue;
};

export type MasterDataWizardStep =
  | "browse"
  | "review"
  | "otp"
  | "success";

export type MasterDataResponse = {
  success: boolean;
  record: MasterDataDocument;
};

export type MasterDataChangePayload = {
  categoryId: MasterDataCategoryId;
  mode: MasterDataChangeMode;
  next: MasterDataEntryValue;
};

export type MasterDataOtpResponse = {
  success: boolean;
  email: string;
  expiresInSeconds: number;
  message: string;
};

export type MasterDataVerifyResponse = {
  success: boolean;
  record: MasterDataDocument;
  message: string;
};
