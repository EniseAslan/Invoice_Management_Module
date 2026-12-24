import type { NotifyType } from './NotificationContext';
import styles from './Notification.module.scss';

interface NotificationProps {
  message: string;
  type?: NotifyType;
  onClose?: () => void;
}

function Notification({ message, type = 'success', onClose }: NotificationProps) {
  return (
    <div className={`${styles.notification} ${styles[type]}`} role="status">
      <span>{message}</span>
      {onClose && (
        <button
          type="button"
          className={styles.close}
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