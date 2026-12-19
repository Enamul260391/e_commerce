"use client";
import type { ReactNode } from "react";
import { Button } from "./button";
import { Modal } from "./modal";
import { T } from "./t";

const tr = (value: ReactNode) => (typeof value === "string" ? <T k={value} /> : value);

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "নিশ্চিত করুন",
  cancelLabel = "বাতিল",
  pending = false,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: ReactNode;
  description?: ReactNode;
  confirmLabel?: ReactNode;
  cancelLabel?: ReactNode;
  pending?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={typeof title === "string" ? title : String(title)}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={pending}>{tr(cancelLabel)}</Button>
          <Button variant="danger" onClick={onConfirm} disabled={pending}>{tr(confirmLabel)}</Button>
        </>
      }
    >
      {description && <p className="text-muted">{tr(description)}</p>}
    </Modal>
  );
}
