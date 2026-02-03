"use client";

import { useState, useEffect, useCallback } from 'react';
import * as faceapi from 'face-api.js';
import { PROCTOR_CONFIG } from '@/lib/proctorConfig';

export function useFaceAI() {
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [modelError, setModelError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function loadModels() {
      try {
        console.log("Loading FaceAPI models...");
        // Load essential models first
        await Promise.all([
          faceapi.nets.faceLandmark68Net.loadFromUri(PROCTOR_CONFIG.MODELS_URI),
          faceapi.nets.faceRecognitionNet.loadFromUri(PROCTOR_CONFIG.MODELS_URI),
        ]);

        // Try to load SSD, but fallback to Tiny if it fails or if we decide to default to Tiny
        try {
            await faceapi.nets.ssdMobilenetv1.loadFromUri(PROCTOR_CONFIG.MODELS_URI);
        } catch (e) {
            console.warn("SSD Mobilenet model missing, using TinyFaceDetector");
        }

        // Always load TinyFaceDetector as a lightweight option/fallback
        await faceapi.nets.tinyFaceDetector.loadFromUri(PROCTOR_CONFIG.MODELS_URI);

        if (mounted) {
          console.log("FaceAPI models loaded");
          setModelsLoaded(true);
        }
      } catch (err) {
        console.error("Failed to load FaceAPI models:", err);
        if (mounted) {
            setModelError("Failed to load face recognition models. Please ensure model files are in /public/models.");
        }
      }
    }

    loadModels();

    return () => {
      mounted = false;
    };
  }, []);

  const getFaceDescriptor = useCallback(async (video: HTMLVideoElement) => {
    if (!modelsLoaded) return null;

    // Use TinyFaceDetector by default for maximum speed and minimum load
    // This addresses the user's requirement for "fast speed with minimum load"
    let detection;
    try {
        const options = new faceapi.TinyFaceDetectorOptions({ 
            inputSize: 224, // Smaller input size = faster processing
            scoreThreshold: 0.5 
        });
        detection = await faceapi.detectSingleFace(video, options)
            .withFaceLandmarks()
            .withFaceDescriptor();
    } catch (err) {
        console.error("Face detection failed:", err);
        return null;
    }

    return detection;
  }, [modelsLoaded]);

  const matchFace = useCallback((descriptor: Float32Array, referenceDescriptor: Float32Array) => {
    const distance = faceapi.euclideanDistance(descriptor, referenceDescriptor);
    return {
      match: distance < PROCTOR_CONFIG.MATCH_THRESHOLD,
      distance,
      isUncertain: distance >= PROCTOR_CONFIG.MATCH_THRESHOLD && distance <= PROCTOR_CONFIG.MISMATCH_THRESHOLD
    };
  }, []);

  // Simple liveness check based on landmark movement
  // We need history for this. This function just compares two sets of landmarks.
  const checkLiveness = useCallback((landmarks1: faceapi.FaceLandmarks68, landmarks2: faceapi.FaceLandmarks68) => {
    const distance = faceapi.euclideanDistance(landmarks1.positions[30], landmarks2.positions[30]); // Nose tip movement
    // If distance is TOO small (0), it might be a static image feed (spoofing)
    // But over 500ms, a real person always moves slightly.
    return distance > 0.5; // Threshold for micro-movement
  }, []);

  return {
    modelsLoaded,
    modelError,
    getFaceDescriptor,
    matchFace,
    checkLiveness
  };
}
