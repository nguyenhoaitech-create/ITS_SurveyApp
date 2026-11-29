const surveyModel = require("../models/surveyModel");

const ALLOWED_CATEGORIES = [
  "intersection", "traffic-light", "camera", "sensor", "vms",
  "bus-stop", "parking", "station", "congestion", "accident",
  "roadwork", "toll", "fuel", "other"
];

const ALLOWED_TRAFFIC_FLOWS = [
  "low", "medium", "high", "congested"
];

const ALLOWED_ROAD_CONDITIONS = [
  "good", "fair", "poor", "damaged"
];

exports.getSurveys = (req, res) => {
  const surveys = surveyModel.getAll();

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 100));

  const startIndex = (page - 1) * limit;
  const paginatedSurveys = surveys.slice(startIndex, startIndex + limit);

  return res.json({
    total: surveys.length,
    page,
    limit,
    data: paginatedSurveys,
  });
};

exports.createSurvey = (req, res) => {
  const body = req.body || {};

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const lat = Number(body.lat);
  const lng = Number(body.lng);
  const laneCount = Number(body.laneCount);

  const errors = [];

  if (!name || name.length > 120) {
    errors.push("Tên điểm khảo sát phải có từ 1 đến 120 ký tự.");
  }

  if (!ALLOWED_CATEGORIES.includes(body.category)) {
    errors.push("Loại hạ tầng không hợp lệ.");
  }

  if (!ALLOWED_TRAFFIC_FLOWS.includes(body.trafficFlow)) {
    errors.push("Mật độ giao thông không hợp lệ.");
  }

  if (!ALLOWED_ROAD_CONDITIONS.includes(body.roadCondition)) {
    errors.push("Tình trạng đường không hợp lệ.");
  }

  if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
    errors.push("Vĩ độ không hợp lệ.");
  }

  if (!Number.isFinite(lng) || lng < -180 || lng > 180) {
    errors.push("Kinh độ không hợp lệ.");
  }

  if (!Number.isInteger(laneCount) || laneCount < 1 || laneCount > 10) {
    errors.push("Số làn đường phải là số nguyên từ 1 đến 10.");
  }

  if (errors.length > 0) {
    return res.status(400).json({
      message: "Dữ liệu khảo sát không hợp lệ.",
      errors,
    });
  }

  const newSurvey = {
    ...body,
    id: Date.now(),
    name,
    lat,
    lng,
    laneCount,
    description: typeof body.description === "string" ? body.description.trim() : "",
    timestamp: body.timestamp || new Date().toISOString(),
  };

  const saved = surveyModel.add(newSurvey);
  return res.status(201).json(saved);
};

exports.deleteSurvey = (req, res) => {
  const deleted = surveyModel.delete(req.params.id);

  if (!deleted) {
    return res.status(404).json({
      error: "Không tìm thấy khảo sát.",
    });
  }

  return res.json({
    message: "Đã xóa thành công.",
  });
};
