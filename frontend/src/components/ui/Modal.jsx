import { X } from 'lucide-react';

export default function Modal({ title, open, onClose, children, size = 'max-w-2xl' }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-950/50 p-4">
      <div className={`panel max-h-[90vh] w-full ${size} overflow-hidden`}>
        <div className="flex h-14 items-center justify-between border-b border-slate-200 px-4">
          <h2 className="text-base font-bold text-slate-900">{title}</h2>
          <button className="rounded p-2 text-slate-500 hover:bg-slate-100" onClick={onClose} aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="max-h-[calc(90vh-3.5rem)] overflow-y-auto p-4">{children}</div>
      </div>
    </div>
  );
}
