import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { STORAGE_KEYS, getItem, setItem } from '../services/storageService';
import { INITIAL_SAMPLES, INITIAL_RESULTS } from '../utils/sampleData';
import {
  createSampleRecord,
  canTransitionStage,
  stageToStatus,
  generateSampleId,
  generateBarcodeNumber,
} from '../models/sample';
import {
  isOverdue,
  isSampleCompleted,
  calculateDelayDuration,
  formatDelayTime,
  isApproachingDeadline,
} from '../utils/dateUtils';

const SampleContext = createContext(null);

export function SampleProvider({ children }) {
  const [samples, setSamples] = useState([]);
  const [results, setResults] = useState([]);
  const [settings, setSettings] = useState({
    delayAlertsEnabled: true,
    approachingAlertsEnabled: true,
    soundEnabled: true,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const [storedSamples, storedResults, storedSettings] = await Promise.all([
        getItem(STORAGE_KEYS.SAMPLES, null),
        getItem(STORAGE_KEYS.RESULTS, null),
        getItem(STORAGE_KEYS.SETTINGS, null),
      ]);

      if (!mounted) return;

      if (storedSamples && Array.isArray(storedSamples)) {
        setSamples(storedSamples);
      } else {
        setSamples(INITIAL_SAMPLES);
        await setItem(STORAGE_KEYS.SAMPLES, INITIAL_SAMPLES);
      }

      if (storedResults && Array.isArray(storedResults)) {
        setResults(storedResults);
      } else {
        setResults(INITIAL_RESULTS);
        await setItem(STORAGE_KEYS.RESULTS, INITIAL_RESULTS);
      }

      if (storedSettings) {
        setSettings((prev) => ({ ...prev, ...storedSettings }));
      }

      setLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const persistSamples = async (next) => {
    setSamples(next);
    await setItem(STORAGE_KEYS.SAMPLES, next);
  };

  const persistResults = async (next) => {
    setResults(next);
    await setItem(STORAGE_KEYS.RESULTS, next);
  };

  const updateSettings = async (patch) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    await setItem(STORAGE_KEYS.SETTINGS, next);
  };

  // Enrich samples dynamically with overdue/delayed status
  const enrichedSamples = useMemo(() => {
    return samples.map((sample) => {
      const delayed = isOverdue(sample);
      const delayMinutes = delayed ? calculateDelayDuration(sample.expectedCompletionDate) : 0;
      const computedStatus = stageToStatus(sample.currentStage, delayed);
      return {
        ...sample,
        isDelayed: delayed,
        isApproaching: isApproachingDeadline(sample),
        delayMinutes,
        delayLabel: delayed ? formatDelayTime(delayMinutes) : 'On time',
        status: computedStatus,
      };
    });
  }, [samples]);

  // Dynamic dashboard metrics
  const stats = useMemo(() => {
    return {
      total: enrichedSamples.length,
      inProgress: enrichedSamples.filter(
        (s) => s.status === 'Processing' || s.status === 'Registered'
      ).length,
      delayed: enrichedSamples.filter((s) => s.isDelayed).length,
      awaitingVerification: enrichedSamples.filter(
        (s) => s.status === 'Awaiting Verification'
      ).length,
      verified: enrichedSamples.filter((s) => s.status === 'Verified').length,
      delivered: enrichedSamples.filter((s) => isSampleCompleted(s)).length,
    };
  }, [enrichedSamples]);

  // Deduplicated notifications / alerts
  const alerts = useMemo(() => {
    const list = [];
    const seen = new Set();

    enrichedSamples.forEach((sample) => {
      if (sample.isDelayed && settings.delayAlertsEnabled) {
        const key = `delay:${sample.sampleId}`;
        if (!seen.has(key)) {
          seen.add(key);
          list.push({
            id: key,
            type: 'delayed',
            severity: 'danger',
            sampleId: sample.sampleId,
            patientReference: sample.patientReference,
            testType: sample.testType,
            currentStage: sample.currentStage,
            delayDuration: sample.delayLabel,
            technicianName: sample.technicianName,
          });
        }
      } else if (sample.isApproaching && settings.approachingAlertsEnabled) {
        const key = `approaching:${sample.sampleId}`;
        if (!seen.has(key)) {
          seen.add(key);
          list.push({
            id: key,
            type: 'approaching',
            severity: 'warning',
            sampleId: sample.sampleId,
            patientReference: sample.patientReference,
            testType: sample.testType,
            currentStage: sample.currentStage,
            delayDuration: 'Due soon',
            technicianName: sample.technicianName,
          });
        }
      } else if (isSampleCompleted(sample)) {
        const key = `completed:${sample.sampleId}`;
        if (!seen.has(key)) {
          seen.add(key);
          list.push({
            id: key,
            type: 'completed',
            severity: 'success',
            sampleId: sample.sampleId,
            patientReference: sample.patientReference,
            testType: sample.testType,
            currentStage: sample.currentStage,
            delayDuration: 'Completed',
            technicianName: sample.technicianName,
          });
        }
      }
    });

    return list;
  }, [enrichedSamples, settings]);

  const addSample = async (formData, createdBy) => {
    const sampleId = generateSampleId(samples.length);
    const barcodeNumber = generateBarcodeNumber(sampleId);

    const newSample = createSampleRecord({
      ...formData,
      sampleId,
      barcodeNumber,
      technicianName: createdBy?.fullName || 'Unassigned',
      createdBy,
    });

    await persistSamples([newSample, ...samples]);
    return newSample;
  };

  const getSampleById = (sampleId) =>
    enrichedSamples.find((s) => s.sampleId === sampleId) || null;

  const findSampleByCode = (code) => {
    if (!code) return null;
    const normalized = String(code).trim().toUpperCase();
    return (
      enrichedSamples.find(
        (s) =>
          s.sampleId.toUpperCase() === normalized ||
          s.barcodeNumber.toUpperCase() === normalized
      ) || null
    );
  };

  const updateSampleStage = async ({ sampleId, nextStage, remarks = '', staff }) => {
    const index = samples.findIndex((s) => s.sampleId === sampleId);
    if (index === -1) throw new Error('Sample not found.');

    const current = samples[index];
    if (!canTransitionStage(current.currentStage, nextStage)) {
      throw new Error(
        `Invalid stage transition from "${current.currentStage}" to "${nextStage}".`
      );
    }

    const nowIso = new Date().toISOString();
    const entry = {
      id: `hist-${Date.now()}`,
      previousStage: current.currentStage,
      newStage: nextStage,
      staffName: staff?.fullName || 'Staff',
      staffId: staff?.id || 'SYS',
      date: nowIso.slice(0, 10),
      time: nowIso.slice(11, 16),
      timestamp: nowIso,
      remarks: remarks.trim() || `Moved to ${nextStage}`,
    };

    const updated = {
      ...current,
      currentStage: nextStage,
      status: stageToStatus(nextStage, isOverdue({ ...current, currentStage: nextStage })),
      technicianName: staff?.fullName || current.technicianName,
      updatedAt: nowIso,
      processingHistory: [...(current.processingHistory || []), entry],
    };

    const nextSamples = [...samples];
    nextSamples[index] = updated;
    await persistSamples(nextSamples);
    return updated;
  };

  const getResultBySampleId = (sampleId) =>
    results.find((r) => r.sampleId === sampleId) || null;

  const saveTestResult = async (resultData) => {
    const nowIso = new Date().toISOString();
    const existingIndex = results.findIndex((r) => r.sampleId === resultData.sampleId);
    const record = {
      id: existingIndex >= 0 ? results[existingIndex].id : `res-${Date.now()}`,
      ...resultData,
      status: 'Pending Verification',
      verification: null,
      submittedAt: nowIso,
    };

    const nextResults = [...results];
    if (existingIndex >= 0) {
      nextResults[existingIndex] = record;
    } else {
      nextResults.unshift(record);
    }
    await persistResults(nextResults);

    // Move sample to Awaiting Verification automatically if applicable
    const sIdx = samples.findIndex((s) => s.sampleId === resultData.sampleId);
    if (sIdx >= 0 && samples[sIdx].currentStage !== 'Awaiting Verification') {
      const nextSamples = [...samples];
      nextSamples[sIdx] = {
        ...nextSamples[sIdx],
        currentStage: 'Awaiting Verification',
        status: 'Awaiting Verification',
        updatedAt: nowIso,
        processingHistory: [
          ...(nextSamples[sIdx].processingHistory || []),
          {
            id: `hist-${Date.now()}`,
            previousStage: nextSamples[sIdx].currentStage,
            newStage: 'Awaiting Verification',
            staffName: resultData.technicianName || 'Technician',
            staffId: resultData.technicianId || 'TECH',
            date: nowIso.slice(0, 10),
            time: nowIso.slice(11, 16),
            timestamp: nowIso,
            remarks: 'Test result submitted for verification',
          },
        ],
      };
      await persistSamples(nextSamples);
    }

    return record;
  };

  const verifyTestResult = async ({ sampleId, decision, reason = '', reviewer }) => {
    if (!['Approved', 'Rejected'].includes(decision)) {
      throw new Error('Invalid verification decision.');
    }
    if (decision === 'Rejected' && !reason.trim()) {
      throw new Error('Please provide a reason when returning a result.');
    }

    const rIdx = results.findIndex((r) => r.sampleId === sampleId);
    if (rIdx === -1) throw new Error('Test result not found.');

    const nowIso = new Date().toISOString();
    const updatedResult = {
      ...results[rIdx],
      status: decision,
      verification: {
        reviewerName: reviewer?.fullName || 'Reviewer',
        reviewerId: reviewer?.id || 'REV',
        decision,
        reason: reason.trim(),
        verifiedAt: nowIso,
      },
    };

    const nextResults = [...results];
    nextResults[rIdx] = updatedResult;
    await persistResults(nextResults);

    const sIdx = samples.findIndex((s) => s.sampleId === sampleId);
    if (sIdx >= 0) {
      const nextStage = decision === 'Approved' ? 'Verified' : 'Processing';
      const nextSamples = [...samples];
      nextSamples[sIdx] = {
        ...nextSamples[sIdx],
        currentStage: nextStage,
        status: stageToStatus(nextStage, false),
        updatedAt: nowIso,
        processingHistory: [
          ...(nextSamples[sIdx].processingHistory || []),
          {
            id: `hist-${Date.now()}`,
            previousStage: nextSamples[sIdx].currentStage,
            newStage: nextStage,
            staffName: reviewer?.fullName || 'Reviewer',
            staffId: reviewer?.id || 'REV',
            date: nowIso.slice(0, 10),
            time: nowIso.slice(11, 16),
            timestamp: nowIso,
            remarks:
              decision === 'Approved'
                ? 'Result verified and approved'
                : `Returned for correction: ${reason.trim()}`,
          },
        ],
      };
      await persistSamples(nextSamples);
    }

    return updatedResult;
  };

  return (
    <SampleContext.Provider
      value={{
        samples: enrichedSamples,
        results,
        stats,
        alerts,
        settings,
        loading,
        addSample,
        getSampleById,
        findSampleByCode,
        updateSampleStage,
        getResultBySampleId,
        saveTestResult,
        verifyTestResult,
        updateSettings,
      }}
    >
      {children}
    </SampleContext.Provider>
  );
}

export function useSamples() {
  const ctx = useContext(SampleContext);
  if (!ctx) throw new Error('useSamples must be used within SampleProvider');
  return ctx;
}
