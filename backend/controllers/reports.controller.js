const reportsService = require('../services/reports.service');
const PDFDocument = require('pdfkit');
const ExcelJS = require('exceljs');

async function daily(req, res, next) {
  try {
    const { vendorId, material, status, startDate, endDate } = req.query;
    const data = await reportsService.queryReports({ vendorId, material, status, startDate, endDate });
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function weekly(req, res, next) {
  try {
    const { vendorId, material, status, startDate, endDate } = req.query;
    const data = await reportsService.queryReports({ vendorId, material, status, startDate, endDate });
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function monthly(req, res, next) {
  try {
    const { vendorId, material, status, startDate, endDate } = req.query;
    const data = await reportsService.queryReports({ vendorId, material, status, startDate, endDate });
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function exportPdf(req, res, next) {
  try {
    const { vendorId, material, status, startDate, endDate } = req.query;
    const data = await reportsService.queryReports({ vendorId, material, status, startDate, endDate });

    const doc = new PDFDocument({ size: 'A4', margin: 40 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=report.pdf');
    doc.pipe(res);

    doc.fontSize(18).text('Report', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Date Range: ${startDate || 'N/A'} - ${endDate || 'N/A'}`);
    doc.moveDown();

    doc.fontSize(14).text('Outward Requests', { underline: true });
    data.outwardRequests.forEach((r) => {
      doc.fontSize(10).text(`${r.id} | ${r.material_name} | ${r.quantity} | ${r.status}`);
    });

    doc.addPage();
    doc.fontSize(14).text('Inward Requests', { underline: true });
    data.inwardRequests.forEach((r) => {
      doc.fontSize(10).text(`${r.id} | ${r.material_name} | ${r.quantity} | ${r.status}`);
    });

    doc.end();
  } catch (err) {
    next(err);
  }
}

async function exportExcel(req, res, next) {
  try {
    const { vendorId, material, status, startDate, endDate } = req.query;
    const data = await reportsService.queryReports({ vendorId, material, status, startDate, endDate });

    const workbook = new ExcelJS.Workbook();
    const outSheet = workbook.addWorksheet('Outward Requests');
    outSheet.addRow(['ID', 'Material', 'Quantity', 'Status', 'Created At']);
    data.outwardRequests.forEach((r) => outSheet.addRow([r.id, r.material_name, r.quantity, r.status, r.created_at]));

    const inSheet = workbook.addWorksheet('Inward Requests');
    inSheet.addRow(['ID', 'Material', 'Quantity', 'Status', 'Created At']);
    data.inwardRequests.forEach((r) => inSheet.addRow([r.id, r.material_name, r.quantity, r.status, r.created_at]));

    const gpSheet = workbook.addWorksheet('Gatepasses');
    gpSheet.addRow(['ID', 'Gatepass Number', 'Request Type', 'Request ID', 'Created At']);
    data.gatepasses.forEach((g) => gpSheet.addRow([g.id, g.gatepass_number, g.request_type, g.request_id, g.created_at]));

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=report.xlsx');
    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    next(err);
  }
}

async function getSummaryReports(req, res, next) {
  try {
    const { from, to } = req.query;
    const data = await reportsService.getSummaryReports({ from, to });
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

module.exports = { daily, weekly, monthly, exportPdf, exportExcel, getSummaryReports };
