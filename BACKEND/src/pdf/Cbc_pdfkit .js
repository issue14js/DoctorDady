// ══════════════════════════════════════════════════════════
//  DOCTOR DADY PATHOLOGY LAB — CBC Report Generator
//  Theme: Professional White + Green
//  Uses: pdfkit (npm i pdfkit)
//  Usage: import generateCBCReport from "./generateCBCReport.js"
// ══════════════════════════════════════════════════════════

const C = {
  white:        "#FFFFFF",
  offWhite:     "#F7FAF8",
  borderGray:   "#D1D9D4",
  textDark:     "#1A2E22",
  textMid:      "#3D5247",
  textMuted:    "#7A9488",
  green:        "#1B6B3A",
  greenLight:   "#E8F5EE",
  greenAccent:  "#4CAF50",
  red:          "#C0392B",
  redLight:     "#FDECEA",
  orange:       "#D4820A",
  orangeLight:  "#FEF6E7",
};

// hex string → pdfkit [r, g, b]
function hex(h) {
  const n = parseInt(h.replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function getStatus(val, lo, hi) {
  const v = parseFloat(val);
  if (v < lo) return { label: "LOW",    color: C.red,    bg: C.redLight    };
  if (v > hi) return { label: "HIGH",   color: C.orange, bg: C.orangeLight };
  return         { label: "NORMAL",  color: C.green,  bg: C.greenLight  };
}

function generateCBCReport(doc, res, report) {

  const patientName = report.patientName || "Patient";

  // ── RESPONSE HEADERS ────────────────────────────────
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `inline; filename="${patientName}-report.pdf"`);
  doc.pipe(res);

  const W = doc.page.width;
  const H = doc.page.height;

  // ── BACKGROUND ──────────────────────────────────────
  doc.rect(0, 0, W, H).fill(hex(C.white));

  // ── HEADER BAR ──────────────────────────────────────
  doc.rect(0, 0, W, 90).fill(hex(C.green));
  doc.rect(0, 90, W, 4).fill(hex(C.greenAccent));

  // Lab name
  doc.fillColor(hex(C.white)).font("Helvetica-Bold").fontSize(22)
     .text("DOCTOR DADY PATHOLOGY LAB", 25, 22, { lineBreak: false });
  doc.fillColor(hex(C.greenLight)).font("Helvetica").fontSize(8)
     .text("Accurate  |  Caring  |  Instant  |  Professional Diagnostics", 26, 50);

  // Contact right
  doc.fillColor(hex(C.white)).font("Helvetica").fontSize(8)
     .text("anshurock989@gmail.com", 0, 22, { align: "right", width: W - 25 });
  doc.fillColor(hex(C.greenLight)).font("Helvetica").fontSize(7.5)
     .text("www.doctordadypathology.com", 0, 36, { align: "right", width: W - 25 });
  doc.text("24x7 Reports  |  Digital Delivery", 0, 50, { align: "right", width: W - 25 });

  // ── PATIENT CARD ────────────────────────────────────
  const piY = 106;
  doc.roundedRect(20, piY, W - 40, 68, 8).fill(hex(C.offWhite));
  doc.roundedRect(20, piY, W - 40, 68, 8)
     .strokeColor(hex(C.borderGray)).lineWidth(0.5).stroke();
  // left green strip
  doc.rect(20, piY, 5, 68).fill(hex(C.green));

  doc.fillColor(hex(C.textDark)).font("Helvetica-Bold").fontSize(15)
     .text(report.patientName, 36, piY + 10, { lineBreak: false });

  doc.fillColor(hex(C.textMid)).font("Helvetica").fontSize(8.5)
     .text(
       `Age: ${report.age}   |   Sex: ${report.sex || "Male"}   |   PID: ${report.pid || "—"}`,
       36, piY + 32
     );

  doc.fillColor(hex(C.textMuted)).font("Helvetica").fontSize(8)
     .text(
       `Sample: Blood   |   Instrument: Mindray 300   |   Ref. By: ${report.refBy || "—"}`,
       36, piY + 48
     );

  // Right: dates
  doc.fillColor(hex(C.textMid)).font("Helvetica-Bold").fontSize(7.5)
     .text(`Collected: ${report.collectedOn || "—"}`, 0, piY + 20, { align: "right", width: W - 30 });
  doc.font("Helvetica")
     .text(`Reported:  ${report.reportedOn || "—"}`, 0, piY + 36, { align: "right", width: W - 30 });

  // ── REPORT TITLE ────────────────────────────────────
  const titleY = 186;
  doc.rect(20, titleY, W - 40, 26).fill(hex(C.greenLight));
  doc.moveTo(20, titleY).lineTo(W - 20, titleY)
     .strokeColor(hex(C.green)).lineWidth(1).stroke();
  doc.moveTo(20, titleY + 26).lineTo(W - 20, titleY + 26)
     .strokeColor(hex(C.green)).lineWidth(1).stroke();
  doc.fillColor(hex(C.green)).font("Helvetica-Bold").fontSize(11)
     .text("Complete Blood Count (CBC) Report", 0, titleY + 7, { align: "center" });

  // ── TABLE ───────────────────────────────────────────
  const COL = { inv: 25, result: 240, badge: 320, ref: 405, unit: 520 };
  let tY = 224;
  const ROW_H = 19;

  // Table header row
  doc.rect(20, tY, W - 40, 20).fill(hex(C.green));
  doc.fillColor(hex(C.white)).font("Helvetica-Bold").fontSize(8);
  [
    ["INVESTIGATION",   COL.inv + 5],
    ["RESULT",          COL.result],
    ["STATUS",          COL.badge],
    ["REFERENCE RANGE", COL.ref],
    ["UNIT",            COL.unit],
  ].forEach(([label, x]) => {
    doc.text(label, x, tY + 6, { lineBreak: false });
  });
  tY += 20;

  const rows = [
    { section: "HEMOGLOBIN" },
    { inv: "Hemoglobin (Hb)",            val: report.hemoglobin,          lo: 13.0,   hi: 17.0,   unit: "g/dL",       ref: "13.0 - 17.0"     },
    { section: "RBC COUNT" },
    { inv: "Total RBC Count",            val: report.rbcCount,            lo: 4.5,    hi: 5.5,    unit: "mill/cumm",  ref: "4.5 - 5.5"       },
    { section: "BLOOD INDICES" },
    { inv: "Packed Cell Volume (PCV)",   val: report.hct,                 lo: 40,     hi: 50,     unit: "%",          ref: "40 - 50"         },
    { inv: "Mean Corpuscular Vol (MCV)", val: report.mcv,                 lo: 83,     hi: 101,    unit: "fL",         ref: "83 - 101"        },
    { inv: "MCH",                        val: report.mch,                 lo: 27,     hi: 32,     unit: "pg",         ref: "27 - 32"         },
    { inv: "MCHC",                       val: report.mchc,                lo: 32.5,   hi: 34.5,   unit: "g/dL",       ref: "32.5 - 34.5"     },
    { inv: "RDW",                        val: report.rdw ?? 13.6,         lo: 11.6,   hi: 14.0,   unit: "%",          ref: "11.6 - 14.0"     },
    { section: "WBC COUNT" },
    { inv: "Total WBC Count",            val: report.wbcCount,            lo: 4000,   hi: 11000,  unit: "cumm",       ref: "4000 - 11000"    },
    { section: "DIFFERENTIAL WBC COUNT" },
    { inv: "Neutrophils",                val: report.neutrophils ?? 60,   lo: 50,     hi: 62,     unit: "%",          ref: "50 - 62"         },
    { inv: "Lymphocytes",                val: report.lymphocytes ?? 31,   lo: 20,     hi: 40,     unit: "%",          ref: "20 - 40"         },
    { inv: "Eosinophils",                val: report.eosinophils ?? 1,    lo: 0,      hi: 6,      unit: "%",          ref: "00 - 06"         },
    { inv: "Monocytes",                  val: report.monocytes ?? 7,      lo: 0,      hi: 10,     unit: "%",          ref: "00 - 10"         },
    { inv: "Basophils",                  val: report.basophils ?? 1,      lo: 0,      hi: 2,      unit: "%",          ref: "00 - 02"         },
    { section: "PLATELET COUNT" },
    { inv: "Platelet Count",             val: report.platelets,           lo: 150000, hi: 410000, unit: "cumm",       ref: "150000 - 410000" },
  ];

  const tableTop = tY;

  rows.forEach((row, i) => {
    if (row.section) {
      doc.rect(20, tY, W - 40, ROW_H).fill(hex(C.greenLight));
      doc.fillColor(hex(C.green)).font("Helvetica-Bold").fontSize(8)
         .text(row.section, COL.inv + 5, tY + 5, { lineBreak: false });
    } else {
      const rowBg = i % 2 === 0 ? C.white : C.offWhite;
      doc.rect(20, tY, W - 40, ROW_H).fill(hex(rowBg));

      const { label, color, bg } = getStatus(row.val, row.lo, row.hi);

      // Investigation
      doc.fillColor(hex(C.textDark)).font("Helvetica").fontSize(8.5)
         .text(row.inv, COL.inv + 10, tY + 5, { lineBreak: false });

      // Result
      doc.fillColor(hex(color)).font("Helvetica-Bold").fontSize(9.5)
         .text(String(row.val), COL.result, tY + 5, { lineBreak: false });

      // Status pill
      doc.roundedRect(COL.badge, tY + 3, 52, 13, 3).fill(hex(bg));
      doc.fillColor(hex(color)).font("Helvetica-Bold").fontSize(7.5)
         .text(label, COL.badge + 2, tY + 6, { width: 48, align: "center", lineBreak: false });

      // Reference
      doc.fillColor(hex(C.textMuted)).font("Helvetica").fontSize(8)
         .text(row.ref, COL.ref, tY + 5, { lineBreak: false });

      // Unit
      doc.fillColor(hex(C.textMid)).font("Helvetica").fontSize(8)
         .text(row.unit, COL.unit, tY + 5, { lineBreak: false });
    }

    // Row divider
    doc.moveTo(20, tY + ROW_H).lineTo(W - 20, tY + ROW_H)
       .strokeColor(hex(C.borderGray)).lineWidth(0.3).stroke();

    tY += ROW_H;
  });

  // Outer table border
  doc.rect(20, tableTop, W - 40, tY - tableTop)
     .strokeColor(hex(C.borderGray)).lineWidth(0.5).stroke();

  // ── INTERPRETATION ──────────────────────────────────
  const intY = tY + 14;
  doc.roundedRect(20, intY, W - 40, 38, 6).fill(hex(C.greenLight));
  doc.roundedRect(20, intY, W - 40, 38, 6)
     .strokeColor(hex(C.green)).lineWidth(0.8).stroke();
  doc.rect(20, intY, 5, 38).fill(hex(C.green));

  doc.fillColor(hex(C.green)).font("Helvetica-Bold").fontSize(8)
     .text("Interpretation:", 32, intY + 8, { lineBreak: false });
  doc.fillColor(hex(C.textDark)).font("Helvetica").fontSize(8.5)
     .text(report.interpretation || "Further confirm for Anemia.", 32, intY + 22);

  // ── SIGNATURES ──────────────────────────────────────
  const sigY = H - 120;
  doc.moveTo(20, sigY).lineTo(W - 20, sigY)
     .strokeColor(hex(C.borderGray)).lineWidth(0.5).stroke();

  [
    [55,       "Medical Lab Technician", "(DMLT, BMLT)"],
    [W/2 - 60, "Dr. Kajal Bharti",         "(MD, Pathologist)"],
    [W - 175,  "Dr. Vimal Shah",          "(MD, Pathologist)"],
  ].forEach(([x, l1, l2]) => {
    doc.moveTo(x, sigY + 28).lineTo(x + 120, sigY + 28)
       .strokeColor(hex(C.textMuted)).lineWidth(0.5).stroke();
    doc.fillColor(hex(C.textDark)).font("Helvetica-Bold").fontSize(7.5)
       .text(l1, x, sigY + 32, { width: 120, align: "center" });
    doc.fillColor(hex(C.textMuted)).font("Helvetica").fontSize(7)
       .text(l2, x, sigY + 44, { width: 120, align: "center" });
  });

  // ── FOOTER BAR ──────────────────────────────────────
  doc.rect(0, H - 55, W, 55).fill(hex(C.green));
  doc.rect(0, H - 58, W, 3).fill(hex(C.greenAccent));

  doc.fillColor(hex(C.white)).font("Helvetica-Bold").fontSize(8.5)
     .text("DOCTOR DADY PATHOLOGY LAB", 25, H - 44);
  doc.fillColor(hex(C.greenLight)).font("Helvetica").fontSize(7.5)
     .text("anshurock989@gmail.com  |  www.doctordadypathology.com", 25, H - 28);

  const now = new Date().toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
  doc.fillColor(hex(C.white)).font("Helvetica").fontSize(7.5)
     .text(`Generated: ${now}`, 0, H - 44, { align: "right", width: W - 25 });
  doc.fillColor(hex(C.greenLight))
     .text("Page 1 of 1  |  ****End of Report****", 0, H - 28, { align: "right", width: W - 25 });

  // ── DONE ────────────────────────────────────────────
  doc.end();
}

export default generateCBCReport;