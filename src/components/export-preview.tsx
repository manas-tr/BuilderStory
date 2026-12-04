"use client";
import { useEffect, useRef } from "react";
import { Download, X } from "lucide-react";
export function ExportPreview({
  image,
  filename,
  onClose,
}: {
  image: string;
  filename: string;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = dialog.current;
    el?.showModal();
    return () => el?.close();
  }, []);
  return (
    <dialog
      ref={dialog}
      className="export-dialog"
      aria-labelledby="export-heading"
      onCancel={onClose}
    >
      <div className="export-dialog-heading">
        <div>
          <span className="eyebrow">READY FOR YOUR CORNER OF THE INTERNET</span>
          <h2 id="export-heading">A story worth sharing.</h2>
        </div>
        <button className="icon-button" onClick={onClose} aria-label="Close export preview">
          <X size={18} />
        </button>
      </div>
      <img src={image} alt="Your generated Builder Story card" className="export-preview-image" />
      <a className="button button-lime" href={image} download={filename}>
        <Download size={18} />
        Save PNG
      </a>
      <p>1080 × 1350 · attach it to your post</p>
    </dialog>
  );
}
