import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { useRecognize } from '../ocr/useRecognize';

export type ImageItem = {
  id: string;
  file: File;
  url: string;
  name: string;
  /** Undefined until the image has been read. */
  text?: string;
};

type Props = {
  item: ImageItem;
  onText: (id: string, text: string) => void;
  onRemove: (id: string) => void;
};

export function useCopied(): [boolean, (text: string) => void] {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1600);
    });
  };
  return [copied, copy];
}

export function ResultCard({ item, onText, onRemove }: Props) {
  const { read, stage, status, error } = useRecognize();
  const [copied, copy] = useCopied();
  const textarea = useRef<HTMLTextAreaElement>(null);
  const started = useRef(false);

  const start = () => read(item.file, { onSuccess: (text) => onText(item.id, text) });

  useEffect(() => {
    // The ref keeps React's development double-run from reading the image twice.
    if (started.current) return;
    started.current = true;
    start();
  }, []);

  // Grow the text box to fit, so the page scrolls rather than the box.
  useLayoutEffect(() => {
    const box = textarea.current;
    if (!box) return;
    box.style.height = 'auto';
    box.style.height = `${box.scrollHeight}px`;
  }, [item.text, status]);

  const busy = status === 'idle' || status === 'pending';
  const percent = Math.round(stage.progress * 100);
  const busyLabel =
    stage.phase === 'waiting'
      ? 'Waiting for its turn'
      : stage.phase === 'loading'
        ? 'Getting ready to read'
        : `Reading, ${percent}%`;

  return (
    <motion.li
      className="card"
      layout="position"
      initial={{ opacity: 0, y: -28, scale: 1.04, rotate: -1.2 }}
      animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
      exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.15 } }}
      transition={{ type: 'spring', stiffness: 320, damping: 26 }}
    >
      <div className="card__image">
        <img src={item.url} alt={`The image ${item.name}`} />
        {busy && stage.phase === 'reading' && (
          <motion.span
            className="card__scan"
            aria-hidden="true"
            initial={{ top: '0%' }}
            animate={{ top: `${stage.progress * 100}%` }}
            transition={{ type: 'spring', stiffness: 60, damping: 20 }}
          />
        )}
      </div>

      <div className="card__body">
        <div className="card__bar">
          <span className="card__name" title={item.name}>
            {item.name}
          </span>
          <div className="card__actions">
            {status === 'success' && item.text ? (
              <button type="button" className="button button--primary" onClick={() => copy(item.text ?? '')}>
                {copied ? 'Copied' : 'Copy text'}
              </button>
            ) : null}
            <button type="button" className="button" onClick={() => onRemove(item.id)}>
              Remove
            </button>
          </div>
        </div>

        {busy && (
          <p className="card__status" role="status">
            {busyLabel}
          </p>
        )}

        {status === 'error' && (
          <div className="card__error" role="alert">
            <p>This image couldn't be read. {error?.message}</p>
            <button type="button" className="button" onClick={start}>
              Try again
            </button>
          </div>
        )}

        {status === 'success' &&
          (item.text === '' ? (
            <p className="card__status">No text was found in this image.</p>
          ) : (
            <textarea
              ref={textarea}
              className="card__text"
              aria-label={`Text from ${item.name}`}
              spellCheck={false}
              value={item.text ?? ''}
              onChange={(event) => onText(item.id, event.target.value)}
            />
          ))}
      </div>
    </motion.li>
  );
}
