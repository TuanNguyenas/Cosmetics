import React, { useEffect } from 'react';
import './ConfirmDialog.css';

const ConfirmDialog = ({ 
  isOpen, 
  onConfirm, 
  onCancel, 
  title = "Confirm Action", 
  message = "Are you sure you want to proceed?",
  confirmText = "Confirm",
  cancelText = "Cancel"
}) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="confirm-dialog-overlay" onClick={onCancel}>
      <div className="confirm-dialog-container" onClick={(e) => e.stopPropagation()}>
        <div className="confirm-dialog-icon">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="12" r="10" stroke="#ff6b9d" strokeWidth="2" fill="#fff5f7"/>
            <path d="M12 8V12M12 16H12.01" stroke="#ff6b9d" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </div>
        <h3 className="confirm-dialog-title">
          {title}
        </h3>
        <p className="confirm-dialog-message">
          {message}
        </p>
        <div className="confirm-dialog-actions">
          <button
            onClick={onCancel}
            className="confirm-dialog-button confirm-dialog-button-cancel"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            className="confirm-dialog-button confirm-dialog-button-confirm"
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;