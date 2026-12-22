import { createContext } from 'react';

export type NotifyType = 'success' | 'error' | 'info';

export interface NotificationContextValue {
  notify: (message: string, type?: NotifyType) => void;
  clear: () => void;
}

export const NotificationContext =
  createContext<NotificationContextValue | null>(null);