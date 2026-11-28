import { useEffect, useState } from 'react';
import { notice } from '../api/platform';

export function useNotice() {
  const [message, setMessage] = useState('');
  useEffect(() => { void notice().then(data => setMessage(data.message)).catch(() => {}); }, []);
  return message;
}
