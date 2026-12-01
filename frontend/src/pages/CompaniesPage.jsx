import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { getCompanies } from "../services/companyDirectoryService.js";
import CompanyAvatar from "../components/CompanyAvatar.jsx";
import Pagination from "../components/Pagination.jsx";
import StatePanel from "../components/StatePanel.jsx";

export default function CompaniesPage() {
  const [parameters, setParameters] = useSearchParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const query = parameters.toString();

  useEffect(() => {
    document.title = 'Şirketler | StajFlow';
    const abort = new AbortController();
    setData(null);
    setError('');
    getCompanies(query, abort.signal).then((result) => {
      if (!abort.signal.aborted) setData(result);
    }).catch((failure) => { if (!abort.signal.aborted) setError(failure.message); });
    return () => abort.abort();
  }, [query, attempt]);

  function search(event) {
    event.preventDefault();
    const q = new FormData(event.currentTarget).get('q').trim();
    setParameters(q ? { q } : {});
  }

  return <>
    <div className="directory-heading"><h1 className="page-title">Şirketler</h1>
      <p className="muted">Şirketleri tanıyın, size uygun staj fırsatlarını keşfedin.</p></div>
    <form className="company-search-form" onSubmit={search} key={query} aria-label="Şirket arama">
      <div className="form-field"><label htmlFor="company-search">Şirket, sektör veya konum</label>
        <input id="company-search" name="q" maxLength={200} defaultValue={parameters.get('q') || ''} placeholder="Şirket arayın" /></div>
      <button className="button primary-action" type="submit">Ara</button>
      {parameters.has('q') && <button className="button secondary-button" type="button" onClick={() => setParameters({})}>Temizle</button>}
    </form>
    {error ? <StatePanel title="Şirketler yüklenemedi" isError onRetry={() => setAttempt((value) => value + 1)}>{error}</StatePanel>
      : !data ? <p role="status">Şirketler yükleniyor…</p> : <>
        <p className="directory-count muted">{data.totalCount} şirket</p>
        {!data.items.length ? <StatePanel title="Şirket bulunamadı">{parameters.has('q') ? 'Farklı bir arama yapabilirsiniz.' : 'Kayıtlı şirketler burada listelenecek.'}</StatePanel>
          : <div className="company-directory-grid">{data.items.map((company) => <article className="company-directory-card" key={company.id}>
            <div className="company-directory-brand"><CompanyAvatar name={company.name} logoUrl={company.logoUrl} /><h2>{company.name}</h2></div>
            <p className="muted">{company.industry || 'Sektör belirtilmedi'}</p>
            <p className="muted">{company.location || 'Konum belirtilmedi'}</p>
            <span className="company-open-count">{company.openPostingCount} açık ilan</span>
            <div className="company-directory-actions">
              <Link className="button secondary-button" aria-label={`${company.name} hakkında`} to={`/sirketler/${company.id}`}>Hakkında</Link>
              <Link className="button" aria-label={`${company.name} ilanları`} to={`/staj-ilanlari?companyId=${company.id}`}>İlanlar</Link>
            </div>
          </article>)}</div>}
        <Pagination page={data.page} totalPages={data.totalPages} onPageChange={(page) => {
          const next = new URLSearchParams(parameters); next.set('page', page); setParameters(next);
          document.querySelector('.directory-heading')?.scrollIntoView({ block: 'start' });
        }} />
      </>}
  </>;
}
