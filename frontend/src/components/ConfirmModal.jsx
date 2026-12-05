import { useEffect, useRef } from 'react';
import Button from './Button';

// La modale s'ouvre dès que message n'est pas vide
export default function ConfirmModal({ message, onConfirm, onCancel, confirmLabel = 'Supprimer' }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    if (message) dialogRef.current.showModal();
    else dialogRef.current.close();
  }, [message]);

  return (
    <dialog ref={dialogRef} className="modal" onClose={onCancel}>
      <p>{message}</p>
      <div className="actions">
        <Button content="Annuler" onClick={onCancel} />
        <Button content={confirmLabel} className="primary" onClick={onConfirm} />
      </div>
    </dialog>
  );
}
