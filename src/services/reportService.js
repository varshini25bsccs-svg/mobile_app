import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { formatDate, formatDateTime } from '../utils/dateUtils';

export const LAB_INFO = {
  name: 'LabLink Diagnostic Laboratory',
  address: '42 Healthcare Avenue, Medical District, Coimbatore - 641046',
  phone: '+91 422 200 4500',
  email: 'reports@lablink-diagnostics.example',
};

export function buildReportHtml({ sample, result }) {
  if (!result || result.status !== 'Approved') {
    throw new Error(
      'Cannot generate final patient report from pending or rejected results.'
    );
  }

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <style>
          body { font-family: Arial, sans-serif; color: #0F172A; margin: 28px; }
          .header { border-bottom: 3px solid #0B63CE; padding-bottom: 12px; margin-bottom: 20px; }
          .lab-name { font-size: 22px; font-weight: bold; color: #0B63CE; margin: 0; }
          .lab-meta { font-size: 12px; color: #64748B; margin-top: 4px; }
          .badge { display: inline-block; background: #DCFCE7; color: #16A34A; padding: 4px 10px; border-radius: 12px; font-size: 12px; font-weight: bold; }
          .grid { display: flex; justify-content: space-between; margin-bottom: 20px; background: #F4F7FA; padding: 14px; border-radius: 8px; }
          .grid-col { width: 48%; font-size: 13px; line-height: 1.6; }
          table { width: 100%; border-collapse: collapse; margin-top: 10px; }
          th { background: #0B63CE; color: #FFFFFF; padding: 10px; text-align: left; font-size: 13px; }
          td { border-bottom: 1px solid #E2E8F0; padding: 10px; font-size: 13px; }
          .remarks { margin-top: 16px; font-size: 13px; background: #F8FAFC; padding: 10px; border-left: 3px solid #0D9488; }
          .footer { margin-top: 40px; border-top: 1px solid #E2E8F0; padding-top: 12px; font-size: 11px; color: #64748B; display: flex; justify-content: space-between; }
          .sig { margin-top: 28px; display: flex; justify-content: space-between; font-size: 13px; }
        </style>
      </head>
      <body>
        <div class="header">
          <p class="lab-name">${LAB_INFO.name}</p>
          <p class="lab-meta">${LAB_INFO.address}</p>
          <p class="lab-meta">Phone: ${LAB_INFO.phone} | Email: ${LAB_INFO.email}</p>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
          <h2 style="margin:0; font-size:18px;">Diagnostic Test Report</h2>
          <span class="badge">VERIFIED</span>
        </div>

        <div class="grid">
          <div class="grid-col">
            <strong>Patient Name:</strong> ${sample.patientName}<br />
            <strong>Patient ID:</strong> ${sample.patientId}<br />
            <strong>Sample ID:</strong> ${sample.sampleId}
          </div>
          <div class="grid-col">
            <strong>Test Type:</strong> ${sample.testType}<br />
            <strong>Test Date:</strong> ${formatDate(result.testDate)}<br />
            <strong>Report Date:</strong> ${formatDateTime(new Date().toISOString())}
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Test Name</th>
              <th>Result</th>
              <th>Unit</th>
              <th>Reference Range</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>${result.testName}</td>
              <td><strong>${result.resultValue}</strong></td>
              <td>${result.unit}</td>
              <td>${result.referenceRange}</td>
            </tr>
          </tbody>
        </table>

        ${
          result.remarks
            ? `<div class="remarks"><strong>Technician Remarks:</strong> ${result.remarks}</div>`
            : ''
        }

        <div class="sig">
          <div>
            <strong>Performed By:</strong><br />
            ${result.technicianName}
          </div>
          <div style="text-align:right;">
            <strong>Verified By:</strong><br />
            ${result.verification?.reviewerName || 'Authorized Reviewer'}<br />
            <span style="font-size:11px; color:#64748B;">${formatDateTime(result.verification?.verifiedAt)}</span>
          </div>
        </div>

        <div class="footer">
          <span>This is a computer-generated diagnostic report from LabLink.</span>
          <span>Status: ${result.status}</span>
        </div>
      </body>
    </html>
  `;
}

export async function generateAndShareReportPdf({ sample, result }) {
  const html = buildReportHtml({ sample, result });
  const { uri } = await Print.printToFileAsync({ html });
  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(uri, {
      mimeType: 'application/pdf',
      dialogTitle: `LabLink Report - ${sample.sampleId}`,
      UTI: 'com.adobe.pdf',
    });
  }
  return uri;
}

export async function printBarcodeHtml({ sample }) {
  const html = `
    <!DOCTYPE html>
    <html>
      <body style="font-family: Arial, sans-serif; text-align:center; padding:40px;">
        <h2 style="color:#0B63CE; margin-bottom:4px;">LabLink Sample Label</h2>
        <p style="color:#64748B; margin-top:0;">${sample.testType} | ${sample.patientName}</p>
        <div style="border:2px solid #0F172A; display:inline-block; padding:20px 36px; border-radius:8px; margin:20px 0;">
          <div style="font-size:28px; font-weight:bold; letter-spacing:3px;">${sample.barcodeNumber}</div>
          <div style="font-size:16px; margin-top:8px; color:#334155;">${sample.sampleId}</div>
        </div>
        <p style="font-size:12px; color:#64748B;">Patient ID: ${sample.patientId} | Priority: ${sample.priority}</p>
      </body>
    </html>
  `;
  await Print.printAsync({ html });
}
