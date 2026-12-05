import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { getCompanyPosting } from "../services/companyPostingService.js";
import CompanyPostingForm from "../components/CompanyPostingForm.jsx";
import StatePanel from "../components/StatePanel.jsx";
import PostingAnalysisStatus from "../components/PostingAnalysisStatus.jsx";
import LoadingState from "../components/LoadingState.jsx";

export default function CompanyPostingEditorPage() {
  const { id } = useParams();
  const [posting, setPosting] = useState(null);
  const [isLoading, setIsLoading] = useState(Boolean(id));
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const navigate = useNavigate();
  const isArchived = posting && posting.status !== 'Draft' && (posting.status === 'Closed' || posting.applicationDeadline && new Date(posting.applicationDeadline) <= new Date());
  const returnTo = posting?.status === 'Draft' ? '/sirket/taslak-ilanlar' : isArchived ? '/sirket/gecmis-ilanlar' : '/sirket/ilanlar';
  const title = !id ? 'Yeni staj ilanı' : posting?.status === 'Draft' ? 'Taslağı düzenle' : isArchived ? 'İlanı yeniden yayımla' : 'İlanı düzenle';

  useEffect(() => { document.title = `${title} | StajFlow`; }, [title]);

  useEffect(() => {
    if (!id) { setPosting(null); setError(null); setIsLoading(false); return; }
    const abort = new AbortController();
    setIsLoading(true);
    setError(null);
    if (!/^\d+$/.test(id) || Number(id) < 1 || Number(id) > 2147483647) {
      setError({ status: 404, message: 'İlan bulunamadı.' });
      setIsLoading(false);
      return () => abort.abort();
    }
    getCompanyPosting(id, abort.signal).then((data) => {
      if (!abort.signal.aborted) setPosting(data);
    }).catch((failure) => { if (!abort.signal.aborted) setError(failure); })
      .finally(() => { if (!abort.signal.aborted) setIsLoading(false); });
    return () => abort.abort();
  }, [id, attempt]);

  return <div className="company-editor-page">
    <Link className="back-link" to={returnTo}>← {posting?.status === 'Draft' ? 'Taslak ilanlara dön' : isArchived ? 'Geçmiş ilanlara dön' : 'İlanlarıma dön'}</Link>
    <div className="posting-management-heading"><div>
      <h1 className="page-title">{title}</h1>
      </div>
      {!isLoading && !error && posting && <PostingAnalysisStatus key={`analysis-${posting.id}-${posting.rowVersion}`} posting={posting} />}
    </div>
    {isLoading ? <LoadingState detail /> : error ?
      <StatePanel title={error.status === 404 ? 'İlan bulunamadı' : 'İlan yüklenemedi'}
        isError onRetry={error.status === 404 ? undefined : () => setAttempt((value) => value + 1)}>
        {error.status === 404 ? 'Bu ilan mevcut değil veya şirketinize ait değil.' : error.message}
      </StatePanel> :
      <CompanyPostingForm key={posting ? `${posting.id}-${posting.rowVersion}` : 'yeni'} posting={id ? posting : null}
        returnTo={returnTo}
        reload={() => setAttempt((value) => value + 1)}
        onSaved={(status) => navigate(status === 'Draft' ? '/sirket/taslak-ilanlar' : '/sirket/ilanlar', { state: { success: posting?.status === 'Draft' && status === 'Draft' ? 'Değişiklikler taslak olarak kaydedildi.' : id ? 'İlan güncellendi.' : 'İlan oluşturuldu.' } })} />}
  </div>;
}
