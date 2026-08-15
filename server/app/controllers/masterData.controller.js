const {
  getMasterDataService,
  createMasterDataService,
  replaceMasterDataService,
  updateMasterDataService,
  deleteMasterDataService,
} = require("../services/masterData.services");

async function getMasterData(req, res, next) {
  try {
    const record = await getMasterDataService();

    return res.status(200).json({
      success: true,
      record,
    });
  } catch (error) {
    next(error);
  }
}

async function createMasterData(req, res, next) {
  try {
    const record = await createMasterDataService(req.body);

    return res.status(201).json({
      success: true,
      record,
    });
  } catch (error) {
    next(error);
  }
}

async function replaceMasterData(req, res, next) {
  try {
    const record = await replaceMasterDataService(req.body);

    return res.status(200).json({
      success: true,
      record,
    });
  } catch (error) {
    next(error);
  }
}

async function updateMasterData(req, res, next) {
  try {
    const record = await updateMasterDataService(req.body);

    return res.status(200).json({
      success: true,
      record,
    });
  } catch (error) {
    next(error);
  }
}

async function deleteMasterData(req, res, next) {
  try {
    const record = await deleteMasterDataService();

    return res.status(200).json({
      success: true,
      record,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getMasterData,
  createMasterData,
  replaceMasterData,
  updateMasterData,
  deleteMasterData,
};
