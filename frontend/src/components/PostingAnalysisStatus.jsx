import { useCallback, useEffect, useRef, useState } from "react";
import usePollingQuery from "../hooks/usePollingQuery.js";
import { getPostingAnalysis, requestPostingAnalysis } from "../services/companyPostingService.js";

const labels = { NotStarted: 'Henüz başlamadı', Pending: 'Bekliyor', Processing: 'Analiz ediliyor', Completed: 'Tamamlandı', Failed: 'Başarısız' };
const isActive = (analysis) => analysis?.status === 'Pending' || analysis?.status === 'Processing';

export default function PostingAnalysisStatus({ posting }) {
  const load = useCallback(async (signal) => {
    try { return await getPostingAnalysis(posting.id, signal); }
    catch (error) { if (error.status === 404) return null; throw error; }
  }, [posting.id]);
  const { value: analysis, isLoading, failed, reload } = usePollingQuery(load, isActive);
  const request = useRef(null);
  const [busy, setBusy] = useState(false);
  const [requestFailed, setRequestFailed] = useState(false);
  useEffect(() => () => request.current?.abort(), []);
  const open = posting.status === 'Published' && (!posting.applicationDeadline || new Date(posting.applicationDeadline) > new Date());
  const canStart = open && !isLoading && !failed && !isActive(analysis) && (!analysis || analysis.requiresReanalysis || analysis.status === 'Failed');
  const status = isLoading || busy ? 'Pending' : failed || requestFailed ? 'Failed' : analysis?.requiresReanalysis ? 'NotStarted' : analysis?.status || 'NotStarted';

  async function start() {
    if (request.current || !canStart) return;
    const abort = new AbortController();
    request.current = abort;
    setBusy(true);
    setRequestFailed(false);
    try {
      await requestPostingAnalysis(posting.id, abort.signal);
      if (!abort.signal.aborted) reload();
    } catch {
      if (!abort.signal.aborted) setRequestFailed(true);
    } finally {
      if (!abort.signal.aborted) { request.current = null; setBusy(false); }
    }
  }

  return <section className="posting-analysis-status" aria-label="İlan analizi">
    <div className="posting-analysis-status-heading" data-status={status}>
      <h2>İlan analizi</h2>
      <span role="status">{labels[status]}</span>
    </div>
    {canStart && <button type="button" className="button secondary-button" disabled={busy} onClick={start}>{analysis ? 'Yeniden analiz et' : 'Analizi başlat'}</button>}
    {failed && <button type="button" className="button secondary-button" onClick={reload}>Durumu yenile</button>}
  </section>;
}
