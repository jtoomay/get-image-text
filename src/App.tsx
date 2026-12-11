import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { AccentPicker } from './components/AccentPicker';
import { DropStage } from './components/DropStage';
import { ResultCard, useCopied, type ImageItem } from './components/ResultCard';
import { useTheme } from './theme';

type Frame = { top: number; left: number; width: number; height: number };

const EDGE = 14;

function carriesFiles(event: DragEvent) {
  return event.dataTransfer?.types.includes('Files') ?? false;
}

export default function App() {
  const [items, setItems] = useState<ImageItem[]>([]);
  const [notice, setNotice] = useState('');
  const [dragFrom, setDragFrom] = useState<Frame | null>(null);
  const [allCopied, copyAll] = useCopied();
  const [theme, toggleTheme] = useTheme();
  const stage = useRef<HTMLButtonElement>(null);
  const pasteCount = useRef(0);

  const addFiles = useCallback((files: File[]) => {
    if (files.length === 0) return;
    const images = files.filter((file) => file.type.startsWith('image/'));
    const skipped = files.filter((file) => !file.type.startsWith('image/'));
    setNotice(
      skipped.length === 0
        ? ''
        : skipped.length === 1
          ? `${skipped[0].name} isn't an image, so it was skipped.`
          : `${skipped.length} files aren't images, so they were skipped.`,
    );
    setItems((current) => [
      ...images.map((file) => ({
        id: crypto.randomUUID(),
        file,
        url: URL.createObjectURL(file),
        name: file.name,
      })),
      ...current,
    ]);
  }, []);

  // The whole window is the drop target, and Ctrl+V works anywhere.
  useEffect(() => {
    let depth = 0;

    const enter = (event: DragEvent) => {
      if (!carriesFiles(event)) return;
      event.preventDefault();
      depth += 1;
      if (depth === 1 && stage.current) {
        const { top, left, width, height } = stage.current.getBoundingClientRect();
        setDragFrom({ top, left, width, height });
      }
    };
    const over = (event: DragEvent) => {
      if (carriesFiles(event)) event.preventDefault();
    };
    const leave = (event: DragEvent) => {
      if (!carriesFiles(event)) return;
      depth = Math.max(0, depth - 1);
      if (depth === 0) setDragFrom(null);
    };
    const drop = (event: DragEvent) => {
      if (!carriesFiles(event)) return;
      event.preventDefault();
      depth = 0;
      setDragFrom(null);
      addFiles(Array.from(event.dataTransfer?.files ?? []));
    };
    const paste = (event: ClipboardEvent) => {
      const files = Array.from(event.clipboardData?.files ?? []);
      if (files.length === 0) return;
      event.preventDefault();
      addFiles(
        files.map((file) => {
          pasteCount.current += 1;
          return new File([file], `Pasted image ${pasteCount.current}`, { type: file.type });
        }),
      );
    };

    window.addEventListener('dragenter', enter);
    window.addEventListener('dragover', over);
    window.addEventListener('dragleave', leave);
    window.addEventListener('drop', drop);
    window.addEventListener('paste', paste);
    return () => {
      window.removeEventListener('dragenter', enter);
      window.removeEventListener('dragover', over);
      window.removeEventListener('dragleave', leave);
      window.removeEventListener('drop', drop);
      window.removeEventListener('paste', paste);
    };
  }, [addFiles]);

  const setText = useCallback((id: string, text: string) => {
    setItems((current) => current.map((item) => (item.id === id ? { ...item, text } : item)));
  }, []);

  const remove = useCallback((id: string) => {
    setItems((current) => {
      const gone = current.find((item) => item.id === id);
      if (gone) URL.revokeObjectURL(gone.url);
      return current.filter((item) => item.id !== id);
    });
  }, []);

  const removeAll = () => {
    items.forEach((item) => URL.revokeObjectURL(item.url));
    setItems([]);
  };

  const texts = items.map((item) => item.text).filter((text): text is string => Boolean(text));
  const dragging = dragFrom !== null;

  return (
    <MotionConfig reducedMotion="user">
      <main className="page">
        <header className="masthead">
          <div className="masthead__tools">
            <AccentPicker />
            <button type="button" className="button masthead__theme" onClick={toggleTheme}>
              {theme === 'dark' ? 'Light mode' : 'Dark mode'}
            </button>
          </div>
          <h1>Get the text out of an image</h1>
          <p>
            The reading happens in this browser tab. The image and its text stay on this computer and are
            gone when you close the page.
          </p>
        </header>

        <DropStage ref={stage} compact={items.length > 0} dragging={dragging} onFiles={addFiles} />

        {notice && (
          <p className="notice" role="alert">
            {notice}
          </p>
        )}

        {items.length > 1 && (
          <div className="toolbar">
            <span>{items.length} images</span>
            <div className="toolbar__actions">
              {texts.length > 0 && (
                <button
                  type="button"
                  className="button button--primary"
                  onClick={() => copyAll(texts.join('\n\n'))}
                >
                  {allCopied ? 'Copied' : 'Copy all text'}
                </button>
              )}
              <button type="button" className="button" onClick={removeAll}>
                Remove all
              </button>
            </div>
          </div>
        )}

        <ul className="results">
          <AnimatePresence initial={false}>
            {items.map((item, index) => (
              <ResultCard key={item.id} item={item} newest={index === 0} onText={setText} onRemove={remove} />
            ))}
          </AnimatePresence>
        </ul>
      </main>

      {/* While a file is dragged, the drop area's crop marks spring out to the window's corners. */}
      <AnimatePresence>
        {dragFrom && (
          <motion.div
            className="dragframe"
            aria-hidden="true"
            initial={{ ...dragFrom, opacity: 0.6 }}
            animate={{
              top: EDGE,
              left: EDGE,
              width: window.innerWidth - EDGE * 2,
              height: window.innerHeight - EDGE * 2,
              opacity: 1,
            }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
            transition={{ type: 'spring', stiffness: 240, damping: 24 }}
          >
            <span className="crop crop--tl" />
            <span className="crop crop--tr" />
            <span className="crop crop--bl" />
            <span className="crop crop--br" />
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
