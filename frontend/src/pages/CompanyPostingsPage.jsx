import { useEffect, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router";
import { getMyPostings } from "../services/companyPostingService.js";
import { compensationLabel, formatDate, locationLabel, postingTitle, workArrangementLabel } from "../components/formatters.js";
import StatePanel from "../components/StatePanel.jsx";
import LoadingState from "../components/LoadingState.jsx";
import Icon from "../components/Icon.jsx";
import Pagination from "../components/Pagination.jsx";

export default function CompanyPostingsPage() {
  const [postings, setPostings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const location = useLocation();
  const [parameters, setParameters] = useSearchParams();
  const requestedPage = Number(parameters.get('page') || 1);
  const totalPages = Math.ceil(postings.length / 5);
  const page = Math.min(Math.max(1, totalPages), Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1);
  const visiblePostings = postings.slice((page - 1) * 5, page * 5);

  useEffect(() => {
    document.title = 'İlanlarım | StajFlow';
    const abort = new AbortController();
    setIsLoading(true);
    setError('');
    getMyPostings(abort.signal, false).then((data) => {
      if (!abort.signal.aborted) setPostings(data.filter((posting) => posting.status === 'Published'));
    }).catch((failure) => {
      if (!abort.signal.aborted) setError(failure.message);
    }).finally(() => { if (!abort.signal.aborted) setIsLoading(false); });
    return () => abort.abort();
  }, [attempt]);

  return <section className="company-managed-postings">
    <div className="posting-management-heading">
      <div><h1 className="page-title">İlanlarım</h1><p className="muted">Yayında olan güncel staj ilanlarınızı yönetin.</p></div>
      <Link className="button primary-action" to="/sirket/ilanlar/yeni"><Icon name="briefcase" />Yeni ilan oluştur</Link>
    </div>
    {location.state?.success && <p className="success-notice" role="status">{location.state.success}</p>}
    {isLoading ? <LoadingState /> : error ?
      <StatePanel title="İlanlarınız yüklenemedi" isError onRetry={() => setAttempt((value) => value + 1)}>{error}</StatePanel> :
      postings.length === 0 ? <StatePanel title="Henüz ilanınız yok">İlk staj ilanınızı oluşturarak aradığınız nitelikleri belirleyin.</StatePanel> :
        <>
        <div className="company-list-heading"><span className="badge badge-published">Yayında</span><span className="muted">{postings.length} ilan</span></div>
        <div className="company-posting-list">{visiblePostings.map((posting) => <article className="company-posting-card" key={posting.id}>
          <div className="posting-card-header"><span className="muted">{formatDate(posting.createdAt)}</span></div>
          <div className="company-posting-body"><div className="company-posting-copy"><h2><Link to={`/sirket/ilanlar/${posting.id}/duzenle`}>{postingTitle(posting)}</Link></h2>
          {posting.shortDescription && <p className="muted">{posting.shortDescription}</p>}
          </div><dl className="company-posting-meta">
            <div><dt><Icon name="pin" />Konum</dt><dd>{locationLabel(posting)}</dd></div>
            <div><dt><Icon name="globe" />Çalışma biçimi</dt><dd>{workArrangementLabel(posting.workArrangement)}</dd></div>
            <div><dt><Icon name="calendar" />Son başvuru</dt><dd>{formatDate(posting.applicationDeadline)}</dd></div>
            <div><dt><Icon name="banknote" />Ücret durumu</dt><dd>{compensationLabel(posting.isPaid)}</dd></div>
          </dl></div>
          <div className="profile-form-actions company-card-actions"><Link className="button" to={`/sirket/ilanlar/${posting.id}/duzenle`}><Icon name="edit" />İlanı düzenle</Link>
            <Link className="button secondary-button" to={`/sirket/basvurular?internshipPostingId=${posting.id}`}>Başvuruları incele<Icon name="arrow" /></Link>
          </div>
        </article>)}</div>
        <Pagination page={page} totalPages={totalPages} onPageChange={(nextPage) => {
          const next = new URLSearchParams(parameters);
          next.set('page', nextPage);
          setParameters(next);
          document.querySelector('.company-managed-postings')?.scrollIntoView({ block: 'start' });
        }} /></>}
  </section>;
}
