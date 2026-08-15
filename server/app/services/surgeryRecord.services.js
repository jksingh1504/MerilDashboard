const SurgeryRecord = require("../models/surgeryRecord.model");
const { buildSurgeryRecordFromPayload } = require("../utils/surgeryRecord.utils");

async function createSalesEntryService(payload) {
  const recordData = buildSurgeryRecordFromPayload(payload);
  const record = await SurgeryRecord.create(recordData);

  return record;
}

module.exports = {
  createSalesEntryService,
};
