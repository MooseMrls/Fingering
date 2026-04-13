import { useEffect, useRef, useCallback, useState } from 'react';

export function useHandTracking({ onResults, enabled }) {
  const handsRef = useRef(null);
  const cameraRef = useRef(null);
  const onResultsRef = useRef(onResults);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    onResultsRef.current = onResults;
  }, [onResults]);

  const start = useCallback(async (videoEl) => {
    if (!videoEl || handsRef.current) return;
    setLoading(true);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' },
      });
      videoEl.srcObject = stream;
      await videoEl.play();

      const { Hands } = await import('@mediapipe/hands');
      const { Camera } = await import('@mediapipe/camera_utils');

      const hands = new Hands({
        locateFile: (f) =>
          `https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1646424915/${f}`,
      });

      hands.setOptions({
        maxNumHands: 1,
        modelComplexity: 1,
        minDetectionConfidence: 0.75,
        minTrackingConfidence: 0.6,
      });

      hands.onResults((res) => {
        if (onResultsRef.current) {
          onResultsRef.current(res);
        }
      });

      const camera = new Camera(videoEl, {
        onFrame: async () => {
          await hands.send({ image: videoEl });
        },
        width: 640,
        height: 480,
      });

      camera.start();
      handsRef.current = hands;
      cameraRef.current = camera;
      setLoading(false);
    } catch (err) {
      console.error('Hand tracking error:', err);
      setLoading(false);
      throw err;
    }
  }, []);

  const stop = useCallback(() => {
    cameraRef.current?.stop();
    handsRef.current = null;
    cameraRef.current = null;
  }, []);

  useEffect(() => {
    return () => stop();
  }, [stop]);

  return { start, stop, loading };
}
