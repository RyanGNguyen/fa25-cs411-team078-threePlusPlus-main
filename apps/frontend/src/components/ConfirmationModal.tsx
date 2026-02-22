import React from "react";
import Modal from "./Modal";

interface ConfirmationModalProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  confirmButtonClass?: string;
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  isOpen,
  onConfirm,
  onCancel,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  confirmButtonClass = "btn-primary",
}) => {
  const footer = (
    <>
      <button onClick={onCancel} className="btn btn-ghost">
        {cancelText}
      </button>
      <button onClick={onConfirm} className={`btn ${confirmButtonClass}`}>
        {confirmText}
      </button>
    </>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onCancel}
      title={title}
      footer={footer}
      maxWidth="md"
    >
      <p className="py-4 text-gray-700 dark:text-gray-300">{message}</p>
    </Modal>
  );
};

export default ConfirmationModal;
