
const surveyModel = require("../models/surveyModel");

exports.getSurveys = (req, res) => {
  const surveys = surveyModel.getAll();

  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 100;

  const startIndex = (page - 1) * limit;
  const endIndex = page * limit;
  const paginatedSurveys = surveys.slice(startIndex, endIndex);

  res.json({
    total: surveys.length,
    page,
    limit,
    data: paginatedSurveys,
  });
};

exports.createSurvey = (req, res) => {
  const newSurvey = { id: Date.now(), ...req.body };
  const saved = surveyModel.add(newSurvey);
  res.status(201).json(saved);
};

exports.deleteSurvey = (req, res) => {
  const deleted = surveyModel.delete(req.params.id);

  if (!deleted) {
    return res.status(404).json({
      error: "Không tìm thấy khảo sát",
    });
  }

  return res.json({
    message: "Đã xóa thành công",
  });
};
