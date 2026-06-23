const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');
const qrcode = require('qrcode');
const gatepassModel = require('../models/gatepass.model');
const outwardModel = require('../models/outward.model');
const inwardModel = require('../models/inward.model');
const auditService = require('./audit.service');

function generateGatepassNumber(requestType, requestId) {
  const now = new Date();
  const datePart = now.toISOString().slice(0, 10).replace(/-/g, '');
  const prefix = requestType === 'inward' ? 'GP-INW' : 'GP-OUT';
  return `${prefix}-${datePart}-${String(requestId).padStart(5, '0')}`;
}

async function buildPdf(gatepassInfo, requestDetails) {
  const directory = path.join(__dirname, '..', 'uploads', 'gatepasses');
  await fs.promises.mkdir(directory, { recursive: true });

  const fileName = `gatepass_${gatepassInfo.gatepass_number}.pdf`;
  const pdfPath = path.join(directory, fileName);
  const doc = new PDFDocument({ size: 'A4', margin: 40 });

  const writeStream = fs.createWriteStream(pdfPath);
  doc.pipe(writeStream);

  doc.fontSize(18).text('BHEL-HPVP Gate Pass', { align: 'center' });
  doc.moveDown();

  doc.fontSize(12).text(`Gate Pass Number: ${gatepassInfo.gatepass_number}`);
  doc.text(`Issued At: ${new Date().toLocaleString()}`);
  doc.text(`Request Type: ${gatepassInfo.request_type}`);
  doc.moveDown();

  doc.fontSize(14).text('Vendor Details', { underline: true });
  doc.fontSize(12).text(`Vendor: ${requestDetails.vendor_name}`);
  doc.text(`Contact: ${requestDetails.contact_person || 'N/A'}`);
  doc.text(`Email: ${requestDetails.email || 'N/A'}`);
  doc.text(`Phone: ${requestDetails.phone || 'N/A'}`);
  doc.moveDown();

  doc.fontSize(14).text('Material Details', { underline: true });
  doc.fontSize(12).text(`Material Name: ${requestDetails.material_name}`);
  doc.text(`Material Code: ${requestDetails.material_code || 'N/A'}`);
  doc.text(`Quantity: ${requestDetails.quantity} ${requestDetails.unit || 'Nos'}`);
  doc.text(`Vehicle Number: ${requestDetails.vehicle_number}`);
  if (gatepassInfo.request_type === 'outward') {
    doc.text(`Purpose: ${requestDetails.purpose}`);
    doc.text(`Expected Return Date: ${requestDetails.expected_return_date || 'N/A'}`);
  } else {
    doc.text(`Finished Item Details: ${requestDetails.finished_item_details || 'N/A'}`);
    doc.text(`Return Date: ${requestDetails.return_date || 'N/A'}`);
  }
  doc.moveDown();

  doc.fontSize(14).text('Approval Information', { underline: true });
  doc.fontSize(12).text(`Current Status: ${requestDetails.status}`);
  doc.text(`Approval Stage: ${requestDetails.approval_stage}`);
  doc.text(`Created By: ${requestDetails.created_by_name}`);

  const qrDataUrl = await qrcode.toDataURL(gatepassInfo.qr_code_text);
  const base64Data = qrDataUrl.replace(/^data:image\/png;base64,/, '');
  const qrBuffer = Buffer.from(base64Data, 'base64');

  doc.addPage();
  doc.fontSize(14).text('QR Code Verification', { underline: true, align: 'center' });
  doc.moveDown();
  doc.image(qrBuffer, { fit: [200, 200], align: 'center' });
  doc.moveDown();
  doc.fontSize(12).text('Scan this QR code at the security gate to verify the gate pass.', { align: 'center' });

  doc.end();

  await new Promise((resolve, reject) => {
    writeStream.on('finish', resolve);
    writeStream.on('error', reject);
  });

  return pdfPath;
}

async function generateGatepassForOutward(requestId, user) {
  const request = await outwardModel.getOutwardRequestById(requestId);
  if (!request) {
    throw new Error('Outward request not found');
  }
  if (request.status !== 'approved') {
    throw new Error('Gate pass can only be generated for approved requests');
  }

  const existingGatepass = await gatepassModel.getGatepassForRequest('outward', requestId);
  if (existingGatepass) {
    throw new Error('Gatepass already generated for this request');
  }

  const gatepassNumber = generateGatepassNumber('outward', requestId);
  const qrPayload = JSON.stringify({ gatepassNumber, requestType: 'outward', requestId });
  const pdfPath = await buildPdf({ gatepass_number: gatepassNumber, request_type: 'outward', qr_code_text: qrPayload }, request);
  const gatepassId = await gatepassModel.createGatepass({ gatepass_number: gatepassNumber, request_type: 'outward', request_id: requestId, qr_code_text: qrPayload, pdf_path: pdfPath });
  await outwardModel.attachGatepassToRequest(requestId, gatepassId);

  // Asynchronously notify Vendor via email
  (async () => {
    try {
      const pool = require('../config/database');
      const emailService = require('./email.service');
      const [creatorRows] = await pool.query(
        "SELECT email, full_name FROM users WHERE id = ?",
        [request.created_by]
      );
      if (creatorRows.length > 0) {
        const creator = creatorRows[0];
        await emailService.sendMail({
          to: creator.email,
          subject: `Gatepass Issued - Ref #${requestId}`,
          html: `<div style="font-family: Arial, sans-serif; max-width: 600px; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
                   <h2 style="color: #1e3a8a;">BHEL HPVP Material Gatepass</h2>
                   <p>Dear ${creator.full_name},</p>
                   <p>A gatepass has been generated and is ready for your material movement request.</p>
                   <ul>
                     <li><strong>Request ID:</strong> #${requestId}</li>
                     <li><strong>Gatepass Number:</strong> ${gatepassNumber}</li>
                     <li><strong>Material Name:</strong> ${request.material_name}</li>
                     <li><strong>Quantity:</strong> ${request.quantity} ${request.unit || 'Nos'}</li>
                   </ul>
                   <p>Please login to the portal to download your Gatepass PDF document.</p>
                 </div>`
        });
      }
    } catch (mailErr) {
      console.error('[EMAIL_TRIGGER_ERROR] Failed to send gatepass issuance email:', mailErr);
    }
  })();

  await auditService.logEvent({
    user_id: user.id,
    event_type: 'gatepass_generated',
    event_description: `Generated gate pass ${gatepassNumber} for outward request ${requestId}`,
    entity_type: 'gatepass',
    entity_id: gatepassId,
    ip_address: user.ip_address || null,
    user_agent: user.user_agent || null,
  });

  return await gatepassModel.getGatepassById(gatepassId);
}

async function generateGatepassForInward(requestId, user) {
  const request = await inwardModel.getInwardRequestById(requestId);
  if (!request) {
    throw new Error('Inward request not found');
  }
  if (request.status !== 'approved') {
    throw new Error('Gate pass can only be generated for approved requests');
  }

  const existingGatepass = await gatepassModel.getGatepassForRequest('inward', requestId);
  if (existingGatepass) {
    throw new Error('Gatepass already generated for this request');
  }

  const gatepassNumber = generateGatepassNumber('inward', requestId);
  const qrPayload = JSON.stringify({ gatepassNumber, requestType: 'inward', requestId });
  const pdfPath = await buildPdf({ gatepass_number: gatepassNumber, request_type: 'inward', qr_code_text: qrPayload }, request);
  const gatepassId = await gatepassModel.createGatepass({ gatepass_number: gatepassNumber, request_type: 'inward', request_id: requestId, qr_code_text: qrPayload, pdf_path: pdfPath });
  await inwardModel.attachGatepassToRequest(requestId, gatepassId);

  // Asynchronously notify Vendor via email
  (async () => {
    try {
      const pool = require('../config/database');
      const emailService = require('./email.service');
      const [creatorRows] = await pool.query(
        "SELECT email, full_name FROM users WHERE id = ?",
        [request.created_by]
      );
      if (creatorRows.length > 0) {
        const creator = creatorRows[0];
        await emailService.sendMail({
          to: creator.email,
          subject: `Gatepass Issued - Ref #${requestId}`,
          html: `<div style="font-family: Arial, sans-serif; max-width: 600px; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
                   <h2 style="color: #1e3a8a;">BHEL HPVP Material Gatepass</h2>
                   <p>Dear ${creator.full_name},</p>
                   <p>A gatepass has been generated and is ready for your material movement request.</p>
                   <ul>
                     <li><strong>Request ID:</strong> #${requestId}</li>
                     <li><strong>Gatepass Number:</strong> ${gatepassNumber}</li>
                     <li><strong>Material Name:</strong> ${request.material_name}</li>
                     <li><strong>Quantity:</strong> ${request.quantity} ${request.unit || 'Nos'}</li>
                   </ul>
                   <p>Please login to the portal to download your Gatepass PDF document.</p>
                 </div>`
        });
      }
    } catch (mailErr) {
      console.error('[EMAIL_TRIGGER_ERROR] Failed to send gatepass issuance email:', mailErr);
    }
  })();

  await auditService.logEvent({
    user_id: user.id,
    event_type: 'gatepass_generated',
    event_description: `Generated gate pass ${gatepassNumber} for inward request ${requestId}`,
    entity_type: 'gatepass',
    entity_id: gatepassId,
    ip_address: user.ip_address || null,
    user_agent: user.user_agent || null,
  });

  return await gatepassModel.getGatepassById(gatepassId);
}

async function getGatepass(gatepassId) {
  const gatepass = await gatepassModel.getGatepassById(gatepassId);
  if (!gatepass) {
    throw new Error('Gatepass not found');
  }
  return gatepass;
}

async function listGatepasses(filters) {
  return await gatepassModel.listGatepasses(filters);
}

module.exports = {
  generateGatepassForOutward,
  generateGatepassForInward,
  getGatepass,
  updateGatepassEntryExit: gatepassModel.updateGatepassEntryExit,
  listGatepasses,
};
