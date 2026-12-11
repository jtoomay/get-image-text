import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { recognizeImage, type Stage } from './engine';

const WAITING: Stage = { phase: 'waiting', progress: 0 };

/**
 * Reads the text in an image. Every use shares one scope, so when several
 * images are added they are read one after another by the single OCR worker.
 */
export function useRecognize() {
  const [stage, setStage] = useState<Stage>(WAITING);

  const mutation = useMutation({
    mutationKey: ['ocr'],
    scope: { id: 'ocr' },
    mutationFn: (file: Blob) => recognizeImage(file, setStage),
  });

  const read = (file: Blob, options?: Parameters<typeof mutation.mutate>[1]) => {
    setStage(WAITING);
    mutation.mutate(file, options);
  };

  return { read, stage, status: mutation.status, error: mutation.error };
}
