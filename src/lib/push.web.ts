/** Web build: no push notifications (they're a phone feature). */
export const pushSupported = false;
export const pushEnabled = () => false;
export async function enablePush(_userId: string): Promise<string | null> {
  return 'Notifications are only available in the phone app.';
}
export async function disablePush(): Promise<void> {}
export function useNotificationTaps() {}
