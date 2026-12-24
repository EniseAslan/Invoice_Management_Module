import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import Notification from './Notification';
import { NotificationContext, type NotifyType } from './NotificationContext';
import styles from './NotificationProvider.module.scss';

interface NotificationState {
  message: string;
  type: NotifyType;
}

interface NotificationProviderProps {
  children: ReactNode;
}

function NotificationProvider({ children }: NotificationProviderProps) {
  const [notification, setNotification] = useState<NotificationState | null>(
    null,
  );

  const notify = useCallback(
    (message: string, type: NotifyType = 'success') => {
      setNotification({ message, type });
    },
    [],
  );

  const clear = useCallback(() => setNotification(null), []);

  useEffect(() => {
    if (!notification) return;
    const timer = setTimeout(() => setNotification(null), 3000);
    return () => clearTimeout(timer);
  }, [notification]);

  const value = useMemo(() => ({ notify, clear }), [notify, clear]);

  return (
    <NotificationContext.Provider value={value}>
      {children}
      {notification && (
        <div className={styles.toast}>
          <Notification
            message={notification.message}
            type={notification.type}
            onClose={clear}
          />
        </div>
      )}
    </NotificationContext.Provider>
  );
}

export default NotificationProvider;