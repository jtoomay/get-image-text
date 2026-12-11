import { useRef, type Ref } from 'react';
import { motion } from 'motion/react';

type Props = {
  ref: Ref<HTMLButtonElement>;
  compact: boolean;
  dragging: boolean;
  onFiles: (files: File[]) => void;
};

export function DropStage({ ref, compact, dragging, onFiles }: Props) {
  const input = useRef<HTMLInputElement>(null);

  return (
    <>
      <button
        ref={ref}
        type="button"
        className={`stage${compact ? ' stage--compact' : ''}${dragging ? ' stage--dragging' : ''}`}
        onClick={() => input.current?.click()}
      >
        <span className="crop crop--tl" />
        <span className="crop crop--tr" />
        <span className="crop crop--bl" />
        <span className="crop crop--br" />
        <span className="stage__prompt">
          <motion.span
            className="stage__stroke"
            aria-hidden="true"
            initial={false}
            animate={{ scaleX: dragging ? 1 : 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 30 }}
          />
          <span className="stage__words">{dragging ? 'Let go to read it' : 'Drop images here'}</span>
        </span>
        <span className="stage__hint">or paste a screenshot with Ctrl+V, or click to browse</span>
      </button>
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(event) => {
          onFiles(Array.from(event.target.files ?? []));
          event.target.value = '';
        }}
      />
    </>
  );
}
