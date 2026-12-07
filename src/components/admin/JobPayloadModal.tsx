'use client';

import React from 'react';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

export interface JobPayloadModalProps {
  open: boolean;
  title: string;
  payload: unknown;
  onClose: () => void;
}

export function JobPayloadModal({
  open,
  title,
  payload,
  onClose
}: JobPayloadModalProps): React.JSX.Element {
  const formatted =
    payload !== undefined && payload !== null
      ? JSON.stringify(payload, null, 2)
      : 'No payload output recorded.';

  return (
    <Modal
      open={open}
      title={title}
      onClose={onClose}
      maxWidthClass="max-w-2xl"
      footer={
        <Button variant="outline" onClick={onClose}>
          Close
        </Button>
      }
    >
      <pre className="overflow-x-auto rounded-xl border border-border bg-canvas p-4 font-mono text-xs text-ink">
        {formatted}
      </pre>
    </Modal>
  );
}
