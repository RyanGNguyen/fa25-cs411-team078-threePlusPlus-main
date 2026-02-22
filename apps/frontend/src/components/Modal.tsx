import React from "react";
import type { ReactNode } from "react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string | ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  maxWidth?: "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "5xl";
  showCloseButton?: boolean;
}

const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  footer,
  maxWidth = "md",
  showCloseButton = true,
}) => {
  if (!isOpen) return null;

  const maxWidthClasses = {
    sm: "max-w-sm",
    md: "max-w-md",
    lg: "max-w-lg",
    xl: "max-w-xl",
    "2xl": "max-w-2xl",
    "3xl": "max-w-3xl",
    "4xl": "max-w-4xl",
    "5xl": "max-w-5xl",
  };

  return (
    <div className="modal modal-open">
      <div className={`modal-box ${maxWidthClasses[maxWidth]}`}>
        {/* Header */}
        {title && (
          <>
            {typeof title === "string" ? (
              <h3 className="font-bold text-lg mb-4">{title}</h3>
            ) : (
              <div className="mb-4">{title}</div>
            )}
          </>
        )}

        {/* Content */}
        <div>{children}</div>

        {/* Footer */}
        {footer && <div className="modal-action">{footer}</div>}

        {/* Close button (X) */}
        {showCloseButton && (
          <button
            onClick={onClose}
            className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2"
          >
            ✕
          </button>
        )}
      </div>

      {/* Backdrop */}
      <div className="modal-backdrop" onClick={onClose}>
        <button className="cursor-default">close</button>
      </div>
    </div>
  );
};

export default Modal;
