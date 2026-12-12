import { useOnline } from '../hooks/useOnline';

/** A small strip shown only while the device is offline. */
export function OfflineBanner() {
  if (useOnline()) return null;
  return <p className="offline-banner" role="status">You are offline. Some things will wait until you reconnect.</p>;
}
