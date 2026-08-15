const MasterData = require("../models/masterData.model");
const { AppError } = require("../utils/AppError");
const errorMessages = require("../constants/errorMessage.constants");
const {
  MASTER_DATA_KEY,
  sanitizeMasterDataPayload,
} = require("../utils/masterData.utils");

async function getMasterDataService() {
  const record = await MasterData.findOne({ key: MASTER_DATA_KEY });

  if (!record) {
    throw new AppError(errorMessages.MASTER_DATA_NOT_FOUND, 404);
  }

  return record;
}

async function createMasterDataService(payload) {
  const existing = await MasterData.findOne({ key: MASTER_DATA_KEY });
  if (existing) {
    throw new AppError(errorMessages.MASTER_DATA_ALREADY_EXISTS, 409);
  }

  const normalized = sanitizeMasterDataPayload({
    key: MASTER_DATA_KEY,
    ...payload,
  });

  return MasterData.create(normalized);
}

async function replaceMasterDataService(payload) {
  const normalized = sanitizeMasterDataPayload({
    key: MASTER_DATA_KEY,
    ...payload,
  });

  const record = await MasterData.findOneAndUpdate(
    { key: MASTER_DATA_KEY },
    normalized,
    {
      new: true,
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    },
  );

  return record;
}

async function updateMasterDataService(payload) {
  const existing = await MasterData.findOne({ key: MASTER_DATA_KEY });

  if (!existing) {
    throw new AppError(errorMessages.MASTER_DATA_NOT_FOUND, 404);
  }

  const normalized = sanitizeMasterDataPayload(payload);
  Object.assign(existing, normalized);
  await existing.save();

  return existing;
}

async function deleteMasterDataService() {
  const record = await MasterData.findOneAndDelete({ key: MASTER_DATA_KEY });

  if (!record) {
    throw new AppError(errorMessages.MASTER_DATA_NOT_FOUND, 404);
  }

  return record;
}

module.exports = {
  getMasterDataService,
  createMasterDataService,
  replaceMasterDataService,
  updateMasterDataService,
  deleteMasterDataService,
};
