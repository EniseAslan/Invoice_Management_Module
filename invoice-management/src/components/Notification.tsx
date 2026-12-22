import type { NotifyType } from './NotificationContext';
import './Notification.scss';

interface NotificationProps {
  message: string;
  type?: NotifyType;
  onClose?: () => void;
}

function Notification({ message, type = 'success', onClose }: NotificationProps) {
  return (
    <div className={`notification notification--${type}`} role="status">
      <span>{message}</span>
      {onClose && (
        <button
          type="button"
          className="notification__close"
          onClick={onClose}
          aria-label="Close"
        >
          ×
        </button>
      )}
    </div>
  );
}

export default Notification;