import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { getCompany, companyWebsite } from "../services/companyDirectoryService.js";
import CompanyAvatar from "../components/CompanyAvatar.jsx";
import StatePanel from "../components/StatePanel.jsx";

export default function CompanyDetailPage() {
  const { id } = useParams();
  const [company, setCompany] = useState(null);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const abort = new AbortController();
    document.title = 'Şirket hakkında | StajFlow';
    setCompany(null);
    setError(null);
    if (!/^[1-9]\d*$/.test(id) || Number(id) > 2147483647) { setError({ status: 404 }); return () => abort.abort(); }
    getCompany(id, abort.signal).then((result) => {
      if (!abort.signal.aborted) { setCompany(result); document.title = `${result.name} | StajFlow`; }
    }).catch((failure) => { if (!abort.signal.aborted) setError(failure); });
    return () => abort.abort();
  }, [id, attempt]);

  const website = companyWebsite(company?.websiteUrl);
  return <div className="company-directory-detail">
    <Link className="back-link" to="/sirketler">← Şirketlere dön</Link>
    {error ? error.status === 404 ? <StatePanel title="Şirket bulunamadı">Bu şirket artık mevcut olmayabilir.</StatePanel>
      : <StatePanel title="Şirket bilgileri yüklenemedi" isError onRetry={() => setAttempt((value) => value + 1)}>{error.message}</StatePanel>
      : !company ? <p role="status">Şirket bilgileri yükleniyor…</p> : <>
        <header className="company-directory-detail-heading">
          <div className="company-directory-brand"><CompanyAvatar name={company.name} logoUrl={company.logoUrl} /><h1>{company.name}</h1></div>
          <Link className="button primary-action" to={`/staj-ilanlari?companyId=${company.id}`}>İlanlar ({company.openPostingCount})</Link>
        </header>
        <dl className="company-directory-facts">
          <div><dt>Sektör</dt><dd>{company.industry || 'Belirtilmedi'}</dd></div>
          <div><dt>Web sitesi</dt><dd>{website ? <a className="text-link" href={website} target="_blank" rel="noopener noreferrer">{website}</a> : 'Belirtilmedi'}</dd></div>
          <div className="company-directory-location"><dt>Konum</dt><dd>{company.location || 'Belirtilmedi'}</dd></div>
        </dl>
        <section className="company-about"><h2>Hakkında</h2><p>{company.description || 'Şirket henüz bir tanıtım yazısı eklememiş.'}</p></section>
      </>}
  </div>;
}
