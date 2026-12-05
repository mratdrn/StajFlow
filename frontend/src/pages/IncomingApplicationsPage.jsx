import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { getIncomingApplications } from "../services/companyApplicationService.js";
import { getMyPostings } from "../services/companyPostingService.js";
import { applicationStatusLabel, postingTitle } from "../components/formatters.js";
import StatePanel from "../components/StatePanel.jsx";
import Pagination from "../components/Pagination.jsx";
import LoadingState from "../components/LoadingState.jsx";
import Icon from "../components/Icon.jsx";
import CompanyCompatibilityFilters, { compatibilityFilterKeys, readCompatibilityFilters } from "../components/CompanyCompatibilityFilters.jsx";
import { compatibilityScore, requiredCriteriaLabels, scoreBadgeStyle } from "../components/compatibilityLabels.js";

const statusFilters = ['', 'InEvaluation', 'Accepted', 'Rejected'];

export default function IncomingApplicationsPage() {
  const [parameters, setParameters] = useSearchParams();
  const postingId = parameters.get('internshipPostingId') || '';
  const requestedStatus = parameters.get('status');
  const selectedStatus = ['Submitted', 'UnderReview'].includes(requestedStatus) ? 'InEvaluation' : requestedStatus;
  const status = statusFilters.includes(selectedStatus) ? selectedStatus : '';
  const requestedPage = Number(parameters.get('page') || 1);
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const filters = useMemo(() => readCompatibilityFilters(parameters), [parameters]);
  const hasCompatibilityFilters = Object.values(filters).some(Boolean);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 0, totalCount: 0 });
  const [applications, setApplications] = useState(null);
  const [postings, setPostings] = useState([]);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    document.title = 'Başvurular | StajFlow';
    const abort = new AbortController();
    setApplications(null);
    setError('');
    Promise.all([getIncomingApplications(postingId, abort.signal, page, status, filters), getMyPostings(abort.signal)])
      .then(([incomingApplications, companyPostings]) => {
        if (abort.signal.aborted) return;
        setApplications(incomingApplications.items);
        setPagination(incomingApplications);
        if (incomingApplications.page !== page) {
          setParameters((previous) => {
            const next = new URLSearchParams(previous);
            next.set('page', String(incomingApplications.page));
            return next;
          }, { replace: true });
        }
        setPostings(companyPostings);
      }).catch((failure) => { if (!abort.signal.aborted) setError(failure.message); });
    return () => abort.abort();
  }, [postingId, page, status, filters, attempt, setParameters]);

  function changeFilters(values) {
    const next = new URLSearchParams(parameters);
    next.delete('page');
    next.delete('requiredCriteriaStatus');
    next.delete('scoreStatus');
    for (const [name, value] of Object.entries(values)) {
      if (value) next.set(name, value);
      else next.delete(name);
    }
    setParameters(next);
  }

  function changePage(nextPage) {
    const next = new URLSearchParams(parameters);
    next.set('page', String(nextPage));
    setParameters(next);
    document.getElementById('incoming-applications-heading')?.scrollIntoView({ block: 'start' });
  }

  return <section className="incoming-applications-page">
    <div className="posting-management-heading"><div><h1 className="page-title" id="incoming-applications-heading">Başvurular</h1>
      <p className="muted">Adayları inceleyin ve başvuruları değerlendirin.</p></div>
      <button className="button secondary-button" type="button" onClick={() => setAttempt((value) => value + 1)}>Başvuruları yenile</button></div>
    <div className="company-filter-toolbar">
      <div className="application-posting-filter form-field"><label htmlFor="basvuru-ilani">İlana göre göster</label>
      <select id="basvuru-ilani" value={postingId} onChange={(event) => changeFilters({ internshipPostingId: event.target.value })}>
        <option value="">Tüm ilanlarım</option>
        {postings.map((posting) => <option key={posting.id} value={posting.id}>{postingTitle(posting)}</option>)}
      </select></div>
      <p className="muted" role="status">{applications && !error ? `${pagination.totalCount} başvuru · Bu sayfada ${applications.length} kayıt` : 'Başvurularınız'}</p>
      <div className="application-status-filters company-application-status-filters" role="group" aria-label="Başvuru durumuna göre filtrele">
        {statusFilters.map((value) => <button className="button secondary-button application-status-filter" key={value || 'All'}
          type="button" aria-pressed={status === value} onClick={() => {
            if (status !== value) changeFilters({ status: value });
          }}>{value ? applicationStatusLabel(value) : 'Tümü'}</button>)}
      </div>
      <CompanyCompatibilityFilters key={JSON.stringify(filters)} active={filters} onApply={changeFilters}
        onClear={() => changeFilters(Object.fromEntries(compatibilityFilterKeys.map((name) => [name, ''])))} />
    </div>
    {error ? <StatePanel title="Gelen başvurular yüklenemedi" isError onRetry={() => setAttempt((value) => value + 1)}>{error}</StatePanel> : !applications ? <LoadingState /> :
      !applications.length && (status || hasCompatibilityFilters) ? <StatePanel title="Filtrelere uyan başvuru yok">Daha fazla sonuç için filtreleri değiştirebilirsiniz.</StatePanel> : !applications.length ? <StatePanel title="Henüz başvuru yok">{postingId ? 'Seçtiğiniz ilana henüz başvuru gelmedi.' : 'Öğrenciler ilanlarınıza başvurduğunda burada görünecek.'}</StatePanel> : <>
        <p className="incoming-table-hint">Tüm sütunları görmek için tabloyu yana kaydırabilirsiniz.</p>
        <div className="incoming-applications-table-wrapper" role="region" aria-label="Gelen başvurular tablosu" tabIndex={0}>
          <table className="incoming-applications-table">
            <caption className="sr-only">İlanlarınıza yapılan başvurular</caption>
            <thead><tr><th scope="col">Aday</th><th scope="col">Başvurulan ilan</th><th scope="col">Başvuru tarihi</th><th scope="col">Uyumluluk</th><th scope="col">Durum</th><th scope="col">İşlem</th></tr></thead>
            <tbody>{applications.map((application) => {
              const posting = postings.find((posting) => posting.id === application.internshipPostingId);
              const title = postingTitle({ title: application.title, companyName: posting?.companyName || '' });
              return <tr key={application.id}>
              <td><Link className="incoming-candidate-name" to={`/sirket/basvurular/${application.id}`}>{application.studentFullName}</Link>
                <p className="muted incoming-candidate-education">
                  {application.university && <span>{application.university}</span>}
                  {application.department && <span>{application.department}</span>}
                  {!application.university && !application.department && 'Eğitim bilgisi belirtilmemiş'}
                </p></td>
              <td>{title}</td>
              <td><time dateTime={application.appliedAt}>{new Date(application.appliedAt).toLocaleDateString('tr-TR')}<span className="muted">{new Date(application.appliedAt).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}</span></time></td>
              <td><strong className={`incoming-score${compatibilityScore(application.evaluation) === null ? ' incoming-score-unavailable' : ''}`}
                style={compatibilityScore(application.evaluation) !== null ? scoreBadgeStyle(application.evaluation.score) : undefined}>{compatibilityScore(application.evaluation) ?? 'Hesaplanamadı'}</strong>
                <p className="muted">{requiredCriteriaLabels[application.evaluation?.requiredCriteriaStatus] || requiredCriteriaLabels.Unavailable}</p></td>
              <td><span className={`badge incoming-status incoming-status-${application.status.toLowerCase()}${application.status === 'Accepted' ? ' badge-accepted' : ''}`}>{applicationStatusLabel(application.status)}</span></td>
              <td><Link className="button secondary-button" aria-label={`Başvuruyu incele: ${application.studentFullName} - ${title}`} to={`/sirket/basvurular/${application.id}`}>İncele<Icon name="arrow" /></Link></td>
            </tr>;
            })}</tbody>
          </table>
        </div>
        <Pagination page={pagination.page} totalPages={pagination.totalPages} onPageChange={changePage} />
      </>}
  </section>;
}
