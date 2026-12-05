import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router";
import { getIncomingApplication, updateApplicationStatus } from "../services/companyApplicationService.js";
import { applicationStatusLabel } from "../components/formatters.js";
import StatePanel from "../components/StatePanel.jsx";
import LoadingState from "../components/LoadingState.jsx";
import CompatibilityResult from "../components/CompatibilityResult.jsx";

export default function CompanyApplicationDetailPage() {
  const { id } = useParams();
  const [application, setApplication] = useState(null);
  const [error, setError] = useState(null);
  const [registrationError, setRegistrationError] = useState('');
  const [hasConflict, setHasConflict] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const registrationAbort = useRef(null);

  useEffect(() => {
    document.title = 'Başvuruyu incele | StajFlow';
    const abort = new AbortController();
    setApplication(null); setError(null); setRegistrationError(''); setHasConflict(false);
    if (!/^[1-9]\d*$/.test(id) || Number(id) > 2147483647) { setError({ status: 404 }); return () => abort.abort(); }
    getIncomingApplication(id, abort.signal).then((data) => {
      if (abort.signal.aborted) return;
      setApplication(data);
    }).catch((failure) => { if (!abort.signal.aborted) setError(failure); });
    return () => { abort.abort(); registrationAbort.current?.abort(); };
  }, [id, attempt]);

  async function save(status) {
    if (isSaving || hasConflict || !['Accepted', 'Rejected'].includes(status) || ['Accepted', 'Rejected', 'Withdrawn'].includes(application.status)) return;
    const abort = new AbortController();
    registrationAbort.current = abort;
    setIsSaving(true); setRegistrationError('');
    try {
      const current = await updateApplicationStatus(id, status, application.rowVersion, abort.signal);
      if (abort.signal.aborted) return;
      setApplication(current);
    } catch (failure) {
      if (abort.signal.aborted) return;
      setRegistrationError(failure.message);
      setHasConflict(failure.status === 409);
    } finally { if (!abort.signal.aborted) setIsSaving(false); }
  }

  return <div className="profile-page company-application-detail">
    <Link className="back-link" to="/sirket/basvurular">← Gelen başvurulara dön</Link>
    <div className="posting-management-heading"><div><h1 className="page-title">Başvuruyu incele</h1>
      <p className="muted">Aday bilgilerini ve özgeçmişini inceleyerek başvuruyu değerlendirin.</p></div></div>
    {error ? error.status === 404 ? <StatePanel title="Başvuru bulunamadı">Bu başvuru mevcut değil veya şirketinize ait bir ilana yapılmamış.</StatePanel> :
      <StatePanel title="Başvuru yüklenemedi" isError onRetry={() => setAttempt((value) => value + 1)}>{error.message}</StatePanel> : !application ? <LoadingState /> : <>
        <article className="profile-card">
          <header className="company-candidate-heading">
            <div><h2>{application.studentFullName}</h2><p className="muted">{application.title}</p></div>
            <p className="company-application-date">Başvuru zamanı<time dateTime={application.appliedAt}>{new Date(application.appliedAt).toLocaleString('tr-TR')}</time></p>
          </header>
          <CompatibilityResult result={application.evaluation} snapshot audience="company" />
          <dl className="company-application-details">
            <div><dt>Ön yazı</dt><dd>{application.coverLetter || 'Eklenmedi'}</dd></div>
          </dl>
          <section className="application-section" aria-labelledby="durum-baslik"><h2 id="durum-baslik">{['Accepted', 'Rejected', 'Withdrawn'].includes(application.status) ? 'Başvuru durumu' : 'Başvuruyu değerlendir'}</h2>
            {application.status === 'Withdrawn' && <p className="muted">Başvuru geri çekilmiş; durumu değiştirilemez.</p>}
            {registrationError && <p className="form-alert" role="alert">{registrationError}</p>}
            <div className="company-candidate-actions" aria-busy={isSaving}>
              <div className="company-candidate-links">
                <Link className="button" to={`/sirket/basvurular/${application.id}/ozgecmis`}>CV'yi görüntüle</Link>
                <Link className="button secondary-button" to={`/sirket/ilanlar/${application.internshipPostingId}/duzenle`}>İlanı görüntüle</Link>
                {['Accepted', 'Rejected'].includes(application.status) && <span className="company-final-decision" role="status">{applicationStatusLabel(application.status).toLocaleUpperCase('tr-TR')}</span>}
              </div>
              {!['Accepted', 'Rejected', 'Withdrawn'].includes(application.status) && <div className="company-decision-actions">
                <button className="button company-decision-accept" type="button" disabled={isSaving || hasConflict} onClick={() => save('Accepted')}>Kabul et</button>
                <button className="button danger-button" type="button" disabled={isSaving || hasConflict} onClick={() => save('Rejected')}>Reddet</button>
                {hasConflict && <button className="button secondary-button" type="button" disabled={isSaving} onClick={() => setAttempt((value) => value + 1)}>Güncel başvuruyu yükle</button>}
              </div>}
            </div>
          </section>
        </article>
      </>}
  </div>;
}
