import { useEffect, useState } from 'react';
import { notice } from '../api/platform';

export function useNotice(enabled = true) {
  const [message, setMessage] = useState('');
  useEffect(() => {
    if (enabled) void notice().then(data => setMessage(data.message)).catch(() => {});
  }, [enabled]);
  return message;
}
