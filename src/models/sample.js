export const STAFF_ROLES = [
  'Laboratory Administrator',
  'Laboratory Technician',
  'Lab Reviewer',
];

export const TEST_TYPES = [
  'Blood Test',
  'Urine Test',
  'Sugar Test',
  'CBC Test',
  'Thyroid Test',
  'Lipid Profile',
  'Other',
];

export const PRIORITIES = ['Normal', 'Urgent', 'STAT'];

export const PROCESSING_STAGES = [
  'Registered',
  'Collected',
  'Received',
  'Processing',
  'Quality Check',
  'Awaiting Verification',
  'Verified',
  'Report Delivered',
];

export const SAMPLE_STATUSES = [
  'Registered',
  'Processing',
  'Delayed',
  'Awaiting Verification',
  'Verified',
  'Completed',
];

export function stageToStatus(stage, isDelayed = false) {
  if (stage === 'Report Delivered') return 'Completed';
  if (stage === 'Verified') return 'Verified';
  if (stage === 'Awaiting Verification') return 'Awaiting Verification';
  if (isDelayed) return 'Delayed';
  if (stage === 'Registered' || stage === 'Collected') return 'Registered';
  return 'Processing';
}

export function canTransitionStage(currentStage, nextStage) {
  const currentIndex = PROCESSING_STAGES.indexOf(currentStage);
  const nextIndex = PROCESSING_STAGES.indexOf(nextStage);
  if (currentIndex === -1 || nextIndex === -1) return false;
  // Allow advancing to the next stage (or staying forward by 1 step).
  // Disallow jumping backwards or skipping multiple stages.
  return nextIndex === currentIndex + 1;
}

export function generateSampleId(existingCount = 0) {
  const now = new Date();
  const year = now.getFullYear().toString().slice(-2);
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const seq = String(existingCount + 1).padStart(4, '0');
  const rand = Math.floor(10 + Math.random() * 90);
  return `LL-${year}${month}${day}-${seq}${rand}`;
}

export function generateBarcodeNumber(sampleId) {
  const clean = String(sampleId || '').replace(/[^A-Z0-9]/gi, '').toUpperCase();
  return `BC${clean}`;
}

export function createSampleRecord({
  sampleId,
  barcodeNumber,
  patientId,
  patientName,
  patientPhone = '',
  patientReference,
  testType,
  collectionDate,
  receivedDate,
  expectedCompletionDate,
  currentStage = 'Registered',
  priority = 'Normal',
  status = 'Registered',
  technicianName = 'Unassigned',
  notes = '',
  createdBy = null,
}) {
  const nowIso = new Date().toISOString();
  const id = sampleId || generateSampleId();
  const barcode = barcodeNumber || generateBarcodeNumber(id);
  const ref = patientReference || `REF-${patientId}`;

  return {
    sampleId: id,
    barcodeNumber: barcode,
    patientId: patientId.trim(),
    patientName: patientName.trim(),
    patientPhone: patientPhone.trim(),
    patientReference: ref,
    testType,
    collectionDate: collectionDate || nowIso,
    receivedDate: receivedDate || nowIso,
    expectedCompletionDate:
      expectedCompletionDate ||
      new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    currentStage,
    priority,
    status,
    technicianName,
    notes: notes.trim(),
    createdAt: nowIso,
    updatedAt: nowIso,
    processingHistory: [
      {
        id: `hist-${Date.now()}`,
        previousStage: null,
        newStage: currentStage,
        staffName: createdBy?.fullName || technicianName || 'System',
        staffId: createdBy?.id || 'SYS',
        date: nowIso.slice(0, 10),
        time: nowIso.slice(11, 16),
        timestamp: nowIso,
        remarks: 'Sample registered in LabLink',
      },
    ],
  };
}
