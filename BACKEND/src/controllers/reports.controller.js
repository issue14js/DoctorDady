import reportModel from "../models/report.model.js";
import PDFDocument from "pdfkit";
import generateCBCReport from "../pdf/Cbc_pdfkit .js"

export const submitReport = async (req, res) => {
  const {
    patientName,
    age,
    hemoglobin,
    rbcCount,
    hct,
    mcv,
    mch,
    mchc,
    wbcCount,
    platelets
  } = req.body;

  if (
    patientName === undefined ||
    age === undefined ||
    hemoglobin === undefined ||
    rbcCount === undefined ||
    hct === undefined ||
    mcv === undefined ||
    mch === undefined ||
    mchc === undefined ||
    wbcCount === undefined ||
    platelets === undefined
  ) {
    return res.status(400).json({
      message: "All fields are required"
    });
  }

  try {

    // SAVE TO DB
    const report = await reportModel.create({
      patientName,
      age,
      hemoglobin,
      rbcCount,
      hct,
      mcv,
      mch,
      mchc,
      wbcCount,
      platelets
    });

    // CREATE PDF
//   const PDFDocument = require("pdfkit");
const doc = new PDFDocument({ size: "A4", margin: 0 });

// apna report object pass kar
generateCBCReport(doc, res, {
  patientName: report.patientName,
  age: report.age,
  sex: report.sex,           // "Male" / "Female"
  pid: report.pid,
  refBy: report.refBy,
  collectedOn: report.collectedOn,
  reportedOn: report.reportedOn,
  hemoglobin: report.hemoglobin,
  rbcCount: report.rbcCount,
  hct: report.hct,           // PCV
  mcv: report.mcv,
  mch: report.mch,
  mchc: report.mchc,
  rdw: report.rdw,
  wbcCount: report.wbcCount,
  neutrophils: report.neutrophils,
  lymphocytes: report.lymphocytes,
  eosinophils: report.eosinophils,
  monocytes: report.monocytes,
  basophils: report.basophils,
  platelets: report.platelets,
  interpretation: report.interpretation,
});

  } catch (error) {

    console.error("Error submitting report:", error);

    return res.status(500).json({
      message: "Server error while submitting report"
    });

  }
};