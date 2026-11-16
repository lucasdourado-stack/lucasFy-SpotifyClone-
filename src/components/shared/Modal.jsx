import ScrollArea from './ScrollArea';
import { useEffect, useRef } from 'react';
import IconButton from './IconButton';
import PlayerIcon from '../icons/PlayerIcon';

export default function Modal({ title, children, onClose }) {
  const dialog = useRef(null);
  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);
  return (
    <ScrollArea
      as="dialog"
      ref={dialog}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[min(540px,calc(100%-24px))] rounded-xl bg-spotify-gray p-5 text-spotify-silver shadow-2xl backdrop:bg-spotify-black/80 md:p-7"
    >
      <div className="mb-6 flex items-center justify-between gap-4">
        <h2 className="text-2xl font-bold">{title}</h2>
        <IconButton aria-label="Close dialog" onClick={onClose}>
          <PlayerIcon name="close" />
        </IconButton>
      </div>
      <div onClick={(event) => event.stopPropagation()}>{children}</div>
    </ScrollArea>
  );
}
