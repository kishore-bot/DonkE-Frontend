import { useEffect, useState } from 'react';
import { useApiAction } from '../../../shared/hooks/useApiAction';
import { loadSocial, socialCommand } from '../api/social';
import type { HeadToHead, Social } from '../types';

/** Friends, party, invites and blocks, reloaded from the server after each write. */
export function useSocial(token: string) {
  const [data, setData] = useState<Social>();
  const [loadError, setLoadError] = useState('');
  const [retry, setRetry] = useState(0);
  const [friendId, setFriendId] = useState('');
  const [notice, setNotice] = useState('');
  const [records, setRecords] = useState(() => new Map<string, HeadToHead>());
  const { run, busy, error, errorCode } = useApiAction();

  useEffect(() => {
    let active = true;
    loadSocial(token).then(value => { if (active) setData(value); }).catch(failure => {
      if (active) setLoadError(failure.message);
    });
    return () => { active = false; };
  }, [token, retry]);

  function mutate(path: string, method = 'POST', message = 'Saved') {
    void run(async () => {
      setNotice('');
      await socialCommand(token, path, method);
      setData(await loadSocial(token));
      setNotice(message);
    });
  }

  function reload() {
    setLoadError('');
    setRetry(value => value + 1);
  }

  return { data, loadError, reload, friendId, setFriendId, notice, setNotice, records, setRecords, run, busy, error, errorCode, mutate };
}

export type SocialState = ReturnType<typeof useSocial>;
