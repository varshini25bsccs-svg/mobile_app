import assert from 'node:assert/strict';
import {
  startOfDay,
  isExpectedCompleted,
  isOverdue,
  calculateDelayDuration,
  formatDelayTime,
} from '../src/utils/dateUtils.js';
import {
  canTransitionStage,
  stageToStatus,
  generateSampleId,
  generateBarcodeNumber,
} from '../src/models/sample.js';

const now = new Date('2026-12-31T12:00:00Z');

// startOfDay
const sod = startOfDay(now);
assert.equal(sod.getHours(), 0);
assert.equal(sod.getMinutes(), 0);

// isExpectedCompleted & isOverdue
const pastDue = '2026-12-31T08:00:00Z';
const futureDue = '2026-12-31T18:00:00Z';
assert.equal(isExpectedCompleted(pastDue, now), true);
assert.equal(isExpectedCompleted(futureDue, now), false);

assert.equal(
  isOverdue({ expectedCompletionDate: pastDue, currentStage: 'Processing' }, now),
  true
);
// Completed samples must never be marked delayed
assert.equal(
  isOverdue({ expectedCompletionDate: pastDue, currentStage: 'Report Delivered' }, now),
  false
);
assert.equal(
  isOverdue({ expectedCompletionDate: pastDue, status: 'Completed' }, now),
  false
);

// calculateDelayDuration & formatDelayTime
const delayMins = calculateDelayDuration(pastDue, now);
assert.equal(delayMins, 240);
assert.equal(formatDelayTime(delayMins), '4h overdue');
assert.equal(formatDelayTime(0), 'On time');

// Stage transitions
assert.equal(canTransitionStage('Registered', 'Collected'), true);
assert.equal(canTransitionStage('Registered', 'Verified'), false);
assert.equal(canTransitionStage('Verified', 'Processing'), false);
assert.equal(stageToStatus('Report Delivered', true), 'Completed');

// Sample ID & barcode generation uniqueness
const id1 = generateSampleId(1);
const id2 = generateSampleId(2);
assert.notEqual(id1, id2);
assert.ok(generateBarcodeNumber(id1).startsWith('BC'));

console.log('ALL LABLINK UNIT TESTS PASSED');
