import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ACCENTS, useAccent } from '../accent';

export function AccentPicker() {
  const [accent, choose] = useAccent();
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const wrapper = useRef<HTMLDivElement>(null);

  // Close on a click elsewhere or on Escape.
  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!wrapper.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('pointerdown', outside);
    window.addEventListener('keydown', escape);
    return () => {
      window.removeEventListener('pointerdown', outside);
      window.removeEventListener('keydown', escape);
    };
  }, [open]);

  return (
    <div className="accent" ref={wrapper}>
      <button
        type="button"
        className="button accent__toggle"
        aria-expanded={open}
        aria-controls="accent-panel"
        onClick={() => setOpen((current) => !current)}
      >
        <span className="accent__dot" aria-hidden="true" />
        Accent colour
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id="accent-panel"
            className="accent__panel"
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, transition: { duration: 0.1 } }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
          >
            <div className="accent__grid" role="group" aria-label="Accent colour">
              {ACCENTS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  className="accent__swatch"
                  aria-label={option.name}
                  aria-pressed={option.id === accent.id}
                  style={{ background: `linear-gradient(135deg, ${option.deep} 50%, ${option.bright} 50%)` }}
                  onClick={() => choose(option)}
                  onPointerEnter={() => setPreview(option.name)}
                  onPointerLeave={() => setPreview(null)}
                  onFocus={() => setPreview(option.name)}
                  onBlur={() => setPreview(null)}
                />
              ))}
            </div>
            <p className="accent__name">{preview ?? accent.name}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
