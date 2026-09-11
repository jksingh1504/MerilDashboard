const path = require("path");
const XLSX = require("xlsx");
const { getIstDateParts } = require("./istDate.utils");
const { normalizeSurgeryText } = require("./surgeryRecord.utils");

const TEMPLATE_PATH = path.join(__dirname, "../../meril-master.xlsx");
const TEMPLATE_SHEET_NAME = "Master Data";

const EXPORT_HEADERS = [
  "Surgery Date",
  "Month",
  "Quarter",
  "Financial Year",
  "Surgeon",
  "Hospital",
  "TKR",
  "THR",
  "Area",
  "Assisted By",
  "Distributor",
  "Manager",
  "Brand",
  "Product 1",
  "Product 2",
  "Product 3",
  "Product 4",
  "Product 5",
  "Product 6",
  "Product 7",
  "Product 8",
  "Product 9",
  "Product 10",
  "Column 1",
  "Column 2",
  "",
];

const PRODUCT_COLUMNS = EXPORT_HEADERS.filter((header) =>
  header.startsWith("Product "),
);

const DATE_FORMAT = "dd-mmm-yyyy";
const MONTH_FORMAT = "mmm-yy";
const EXCEL_EPOCH = Date.UTC(1899, 11, 30);

function dateToExcelSerial(date) {
  if (!date || Number.isNaN(new Date(date).getTime())) {
    return null;
  }

  const { year, month, day } = getIstDateParts(new Date(date));
  const utc = Date.UTC(year, month - 1, day);
  return (utc - EXCEL_EPOCH) / 86400000;
}

function toExcelFinancialYear(financialYear) {
  const text = normalizeSurgeryText(financialYear);
  if (!text) {
    return "";
  }

  const fyMatch = text.match(/^FY(\d{2})-(\d{2})$/i);
  if (fyMatch) {
    const startYear = 2000 + Number(fyMatch[1]);
    return `${startYear}-${startYear + 1}`;
  }

  return text;
}

function toExcelOptionalText(value) {
  const text = normalizeSurgeryText(value);
  return text || "--";
}

function formatProductSlot(record, slotName) {
  const slot = (record.products ?? []).find((entry) => entry.slot === slotName);
  if (!slot || !Array.isArray(slot.entries) || slot.entries.length === 0) {
    return "";
  }

  return slot.entries
    .map((entry) => normalizeSurgeryText(entry?.value))
    .filter(Boolean)
    .join(", ");
}

function setCellValue(sheet, row, col, value) {
  if (value === "" || value === null || value === undefined) {
    return;
  }

  const address = XLSX.utils.encode_cell({ r: row, c: col });
  sheet[address] =
    typeof value === "number"
      ? { t: "n", v: value }
      : { t: "s", v: String(value) };
}

function setDateCell(sheet, row, col, date, format = DATE_FORMAT) {
  const serial = dateToExcelSerial(date);
  if (serial === null) {
    return;
  }

  const address = XLSX.utils.encode_cell({ r: row, c: col });
  sheet[address] = { t: "n", v: serial, z: format };
}

function copyHeaderCellWithoutComments(templateCell) {
  const cell = {
    t: templateCell.t,
    v: templateCell.v,
  };

  if (templateCell.z) {
    cell.z = templateCell.z;
  }

  if (templateCell.w) {
    cell.w = templateCell.w;
  }

  if (templateCell.s) {
    cell.s = templateCell.s;
  }

  return cell;
}

function stripSheetComments(sheet) {
  Object.keys(sheet).forEach((key) => {
    if (key.startsWith("!")) {
      return;
    }

    const cell = sheet[key];
    if (cell && typeof cell === "object" && "c" in cell) {
      delete cell.c;
    }
  });

  if (sheet["!comments"]) {
    delete sheet["!comments"];
  }
}

function copyTemplateHeaderRow(templateSheet, targetSheet) {
  for (let col = 0; col < EXPORT_HEADERS.length; col += 1) {
    const address = XLSX.utils.encode_cell({ r: 0, c: col });
    const templateCell = templateSheet[address];

    if (templateCell) {
      targetSheet[address] = copyHeaderCellWithoutComments(templateCell);
      continue;
    }

    setCellValue(targetSheet, 0, col, EXPORT_HEADERS[col]);
  }
}

function writeRecordRow(sheet, rowIndex, record) {
  setDateCell(sheet, rowIndex, 0, record.surgeryDate);
  setDateCell(
    sheet,
    rowIndex,
    1,
    record.month ?? record.surgeryDate,
    MONTH_FORMAT,
  );
  setCellValue(sheet, rowIndex, 2, normalizeSurgeryText(record.quarter));
  setCellValue(sheet, rowIndex, 3, toExcelFinancialYear(record.financialYear));
  setCellValue(sheet, rowIndex, 4, toExcelOptionalText(record.surgeon));
  setCellValue(sheet, rowIndex, 5, toExcelOptionalText(record.hospital));

  if (record.surgeryType === "TKR") {
    setCellValue(sheet, rowIndex, 6, 1);
  }

  if (record.surgeryType === "THR") {
    setCellValue(sheet, rowIndex, 7, 1);
  }

  setCellValue(sheet, rowIndex, 8, normalizeSurgeryText(record.area));
  setCellValue(sheet, rowIndex, 9, toExcelOptionalText(record.assistedBy));
  setCellValue(sheet, rowIndex, 10, toExcelOptionalText(record.distributor));
  setCellValue(sheet, rowIndex, 11, toExcelOptionalText(record.manager));
  setCellValue(sheet, rowIndex, 12, toExcelOptionalText(record.brand));

  PRODUCT_COLUMNS.forEach((columnName, index) => {
    setCellValue(sheet, rowIndex, 13 + index, formatProductSlot(record, columnName));
  });
}

function buildExportFilename(financialYear) {
  const safeYear = normalizeSurgeryText(financialYear).replace(/[^\w-]+/g, "-");
  return `meril-surgery-records-${safeYear || "export"}.xlsx`;
}

function buildSurgeryRecordsWorkbook(records, financialYear) {
  const templateWorkbook = XLSX.readFile(TEMPLATE_PATH, { cellStyles: true });
  const templateSheet = templateWorkbook.Sheets[TEMPLATE_SHEET_NAME];

  if (!templateSheet) {
    throw new Error("Meril master Excel template sheet not found.");
  }

  const sheet = {};
  copyTemplateHeaderRow(templateSheet, sheet);

  records.forEach((record, index) => {
    writeRecordRow(sheet, index + 1, record);
  });

  sheet["!ref"] = XLSX.utils.encode_range({
    s: { r: 0, c: 0 },
    e: {
      r: Math.max(1, records.length),
      c: EXPORT_HEADERS.length - 1,
    },
  });

  if (templateSheet["!cols"]) {
    sheet["!cols"] = templateSheet["!cols"].map((col, index) => {
      if (index !== 1 || !col) {
        return col;
      }

      return {
        ...col,
        width: Math.max(Number(col.width) || 0, 9),
        wch: Math.max(Number(col.wch) || 0, 8),
      };
    });
  }

  if (templateSheet["!rows"]) {
    sheet["!rows"] = [{ ...templateSheet["!rows"][0] }];
  }

  stripSheetComments(sheet);

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, TEMPLATE_SHEET_NAME);

  return {
    buffer: XLSX.write(workbook, {
      type: "buffer",
      bookType: "xlsx",
      cellStyles: true,
    }),
    filename: buildExportFilename(financialYear),
    recordCount: records.length,
  };
}

module.exports = {
  buildSurgeryRecordsWorkbook,
  buildExportFilename,
  EXPORT_HEADERS,
};
