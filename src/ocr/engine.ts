import { createWorker, type Worker } from 'tesseract.js';
import { prepareImage } from './preprocess';

export type Stage = {
  phase: 'waiting' | 'loading' | 'reading';
  /** 0 to 1, meaningful while reading. */
  progress: number;
};

// Worker, WebAssembly core and language data are served by this app itself
// (see scripts/copy-ocr-assets.mjs). Nothing is fetched from another host.
const assetBase = new URL(`${import.meta.env.BASE_URL}tesseract/`, window.location.origin).href;

let workerPromise: Promise<Worker> | null = null;
let onStage: ((stage: Stage) => void) | null = null;

function getWorker(): Promise<Worker> {
  workerPromise ??= createWorker('eng', 1, {
    workerPath: `${assetBase}worker.min.js`,
    corePath: assetBase,
    langPath: assetBase,
    workerBlobURL: false,
    gzip: true,
    // Don't keep a copy of the language data in browser storage.
    cacheMethod: 'none',
    logger: (message) => {
      if (message.status === 'recognizing text') {
        onStage?.({ phase: 'reading', progress: message.progress });
      }
    },
  }).catch((error) => {
    workerPromise = null;
    throw error;
  });
  return workerPromise;
}

// A bullet glyph is usually misread as one of these characters followed by a space.
const MISREAD_BULLET = /^[e*«¢©®°+•·] (?=\S)/;
const LIST_ITEM = /^(?:- |\d+[.)] )/;

/**
 * Cleans up the raw OCR text for pasting: bullets become "- ", and lines that
 * were only broken because the image ran out of width are joined back together.
 */
export function tidy(text: string): string {
  const lines = text.split('\n').map((line) => line.trim().replace(MISREAD_BULLET, '- '));
  const widest = Math.max(...lines.map((line) => line.length));
  const out: string[] = [];
  let previousLength = 0;

  for (const line of lines) {
    if (line === '') {
      if (out.length > 0 && out[out.length - 1] !== '') out.push('');
      previousLength = 0;
      continue;
    }
    // If this line's first word would not have fitted on the previous line,
    // the break was a wrap rather than the end of a paragraph.
    const firstWord = line.split(' ', 1)[0];
    const wrapped =
      previousLength > 0 &&
      !LIST_ITEM.test(line) &&
      previousLength + 1 + firstWord.length > widest * 0.85;
    if (wrapped) out[out.length - 1] += ` ${line}`;
    else out.push(line);
    previousLength = line.length;
  }

  return out.join('\n').trim();
}

/** Reads the text in one image. Call these one at a time. */
export async function recognizeImage(file: Blob, report: (stage: Stage) => void): Promise<string> {
  onStage = report;
  try {
    report({ phase: 'loading', progress: 0 });
    const [worker, prepared] = await Promise.all([getWorker(), prepareImage(file)]);
    report({ phase: 'reading', progress: 0 });
    const { data } = await worker.recognize(prepared);
    return tidy(data.text);
  } catch (error) {
    throw error instanceof Error ? error : new Error(String(error));
  } finally {
    onStage = null;
  }
}
