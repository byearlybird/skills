import { useState } from "react";

type ModalProps = {
  title: string;
  children: React.ReactNode;
  showHeader?: boolean;
  showFooter?: boolean;
  showCloseButton?: boolean;
  isDanger?: boolean;
  isLarge?: boolean;
  confirmLabel?: string;
  onConfirm?: () => void;
  renderFooter?: () => React.ReactNode;
};

export function Modal({ title, children, showHeader = true, showFooter = true, showCloseButton = true, isDanger, isLarge, confirmLabel = "OK", onConfirm, renderFooter }: ModalProps) {
  const [open, setOpen] = useState(true);
  if (!open) return null;
  return (
    <div role="dialog" className={isLarge ? "w-[800px]" : "w-[480px]"}>
      {showHeader && (
        <header>
          <h2>{title}</h2>
          {showCloseButton && <button onClick={() => setOpen(false)}>×</button>}
        </header>
      )}
      <section>{children}</section>
      {showFooter && (renderFooter ? renderFooter() : (
        <footer>
          <button onClick={() => setOpen(false)}>Cancel</button>
          <button className={isDanger ? "bg-red-600" : "bg-blue-600"} onClick={onConfirm}>{confirmLabel}</button>
        </footer>
      ))}
    </div>
  );
}
