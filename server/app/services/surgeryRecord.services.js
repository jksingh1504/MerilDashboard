const mongoose = require("mongoose");
const SurgeryRecord = require("../models/surgeryRecord.model");
const { AppError } = require("../utils/AppError");
const errorMessages = require("../constants/errorMessage.constants");
const { parseFinancialYear } = require("../utils/financialYear.utils");
const {
  istCalendarDate,
  istEndOfDay,
  daysInCalendarMonth,
} = require("../utils/istDate.utils");
const {
  buildSurgeryRecordFromPayload,
  normalizeSurgeryText,
  serializeSurgeryRecord,
} = require("../utils/surgeryRecord.utils");
const { buildSurgeryRecordsWorkbook } = require("../utils/surgeryRecordExport.utils");

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 25;
const MAX_LIMIT = 100;
const SORTABLE_FIELDS = new Set([
  "surgeryDate",
  "surgeon",
  "hospital",
  "area",
  "manager",
  "surgeryType",
]);

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function parsePagination(page, limit) {
  const parsedPage = Math.max(DEFAULT_PAGE, Number(page) || DEFAULT_PAGE);
  const parsedLimit = Math.min(
    MAX_LIMIT,
    Math.max(1, Number(limit) || DEFAULT_LIMIT),
  );

  return {
    page: parsedPage,
    limit: parsedLimit,
    skip: (parsedPage - 1) * parsedLimit,
  };
}

function parseMonthQuery(month) {
  const match = String(month ?? "")
    .trim()
    .match(/^(\d{4})-(\d{2})$/);

  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const monthNumber = Number(match[2]);

  if (monthNumber < 1 || monthNumber > 12) {
    return null;
  }

  return {
    start: istCalendarDate(year, monthNumber, 1),
    end: istEndOfDay(
      year,
      monthNumber,
      daysInCalendarMonth(year, monthNumber),
    ),
  };
}

function buildRecordsFilter({
  fyStart,
  fyEnd,
  search,
  surgeryType,
  area,
  month,
}) {
  const monthRange = parseMonthQuery(month);
  let rangeStart = fyStart;
  let rangeEnd = fyEnd;

  if (monthRange) {
    rangeStart = monthRange.start > fyStart ? monthRange.start : fyStart;
    rangeEnd = monthRange.end < fyEnd ? monthRange.end : fyEnd;
  }

  const filter = {
    surgeryDate:
      rangeStart <= rangeEnd
        ? { $gte: rangeStart, $lte: rangeEnd }
        : { $gte: fyStart, $lt: fyStart },
  };

  const normalizedSearch = normalizeSurgeryText(search);
  if (normalizedSearch) {
    const regex = new RegExp(escapeRegex(normalizedSearch), "i");
    filter.$or = [
      { surgeon: regex },
      { hospital: regex },
      { area: regex },
      { manager: regex },
      { brand: regex },
      { assistedBy: regex },
      { distributor: regex },
    ];
  }

  const normalizedType = normalizeSurgeryText(surgeryType);
  if (normalizedType) {
    filter.surgeryType = normalizedType;
  }

  const normalizedArea = normalizeSurgeryText(area);
  if (normalizedArea) {
    filter.area = normalizedArea;
  }

  return filter;
}

function buildRecordsSort(sortBy, sortOrder) {
  const field = SORTABLE_FIELDS.has(sortBy) ? sortBy : "surgeryDate";
  const direction = String(sortOrder).toLowerCase() === "asc" ? 1 : -1;

  return {
    [field]: direction,
    _id: direction,
  };
}

async function createSalesEntryService(payload) {
  const recordData = buildSurgeryRecordFromPayload(payload);
  const record = await SurgeryRecord.create(recordData);

  return serializeSurgeryRecord(record);
}

async function listSurgeryRecordsService(query = {}) {
  const { fyStart, fyEnd, isEmpty } = parseFinancialYear(query.financialYear);

  if (isEmpty) {
    const { page, limit } = parsePagination(query.page, query.limit);

    return {
      financialYear: query.financialYear,
      records: [],
      pagination: {
        page,
        limit,
        total: 0,
        totalPages: 0,
      },
    };
  }

  const { page, limit, skip } = parsePagination(query.page, query.limit);
  const filter = buildRecordsFilter({
    fyStart,
    fyEnd,
    search: query.search,
    surgeryType: query.surgeryType,
    area: query.area,
    month: query.month,
  });
  const sort = buildRecordsSort(query.sortBy, query.sortOrder);

  const [records, total] = await Promise.all([
    SurgeryRecord.find(filter).sort(sort).skip(skip).limit(limit).lean(),
    SurgeryRecord.countDocuments(filter),
  ]);

  return {
    financialYear: query.financialYear,
    records: records.map(serializeSurgeryRecord),
    pagination: {
      page,
      limit,
      total,
      totalPages: total === 0 ? 0 : Math.ceil(total / limit),
    },
  };
}

async function getSurgeryRecordByIdService(recordId) {
  if (!mongoose.Types.ObjectId.isValid(recordId)) {
    throw new AppError(errorMessages.INVALID_SURGERY_RECORD_ID, 400);
  }

  const record = await SurgeryRecord.findById(recordId).lean();

  if (!record) {
    throw new AppError(errorMessages.SURGERY_RECORD_NOT_FOUND, 404);
  }

  return serializeSurgeryRecord(record);
}

async function updateSurgeryRecordService(recordId, payload) {
  if (!mongoose.Types.ObjectId.isValid(recordId)) {
    throw new AppError(errorMessages.INVALID_SURGERY_RECORD_ID, 400);
  }

  const recordData = buildSurgeryRecordFromPayload(payload);
  const record = await SurgeryRecord.findByIdAndUpdate(recordId, recordData, {
    new: true,
    runValidators: true,
  });

  if (!record) {
    throw new AppError(errorMessages.SURGERY_RECORD_NOT_FOUND, 404);
  }

  return serializeSurgeryRecord(record);
}

async function exportSurgeryRecordsService(query = {}) {
  const { fyStart, fyEnd, isEmpty } = parseFinancialYear(query.financialYear);

  if (isEmpty) {
    return buildSurgeryRecordsWorkbook([], query.financialYear);
  }

  const filter = buildRecordsFilter({
    fyStart,
    fyEnd,
    search: query.search,
    surgeryType: query.surgeryType,
    area: query.area,
    month: query.month,
  });

  const records = await SurgeryRecord.find(filter)
    .sort({ surgeryDate: 1, _id: 1 })
    .lean();

  return buildSurgeryRecordsWorkbook(records, query.financialYear);
}

module.exports = {
  createSalesEntryService,
  listSurgeryRecordsService,
  getSurgeryRecordByIdService,
  updateSurgeryRecordService,
  exportSurgeryRecordsService,
};
