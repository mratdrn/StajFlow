import { Link } from "react-router";
import { formatDate, locationLabel, postingTitle, workArrangementLabel } from "../components/formatters.js";
import Icon from "../components/Icon.jsx";
import LoadingState from "../components/LoadingState.jsx";
import Pagination from "../components/Pagination.jsx";
import StatePanel from "../components/StatePanel.jsx";
import useCompanyPostingList from "../hooks/useCompanyPostingList.js";

export default function CompanyArchivedPostingsPage() {
  const list = useCompanyPostingList({ title: 'Geçmiş İlanlar', archived: true });

  return <section className="company-records-page company-archive-page">
    <div className="posting-management-heading">
      <div><h1 className="page-title">Geçmiş İlanlar</h1><p className="muted">Geçmiş ilanlarınızı inceleyin veya yeniden yayımlayın.</p></div>
      {!list.isLoading && !list.error && <p className="company-record-count">{list.totalCount} ilan</p>}
    </div>
    {list.isLoading ? <LoadingState /> : list.error ?
      <StatePanel title="Geçmiş ilanlar yüklenemedi" isError onRetry={list.reload}>{list.error}</StatePanel> :
      !list.totalCount ? <StatePanel title="Henüz geçmiş ilanınız yok">Süresi dolan veya kapattığınız ilanlar burada görünecek.</StatePanel> : <>
        <div className="company-archive-table-wrapper">
          <table className="company-archive-table">
            <caption className="sr-only">Geçmiş ilanlarınız</caption>
            <thead><tr><th scope="col">İlan</th><th scope="col">Durum</th><th scope="col">Son başvuru</th><th scope="col">İşlemler</th></tr></thead>
            <tbody>{list.items.map((posting) => <tr key={posting.id}>
              <td><Link className="company-record-title" to={`/sirket/ilanlar/${posting.id}/duzenle`}>{postingTitle(posting)}</Link>
                <p className="company-record-meta">{locationLabel(posting)} · {workArrangementLabel(posting.workArrangement)}</p></td>
              <td data-label="Durum">{posting.status === 'Closed' ? 'Kapalı' : 'Süresi doldu'}</td>
              <td data-label="Son başvuru">{formatDate(posting.applicationDeadline)}</td>
              <td><div className="company-archive-actions">
                <Link className="company-record-link" to={`/sirket/basvurular?internshipPostingId=${posting.id}`}>Başvurular<Icon name="arrow" /></Link>
                <Link className="company-record-edit" to={`/sirket/ilanlar/${posting.id}/duzenle`}>Düzenle ve yeniden yayımla</Link>
              </div></td>
            </tr>)}</tbody>
          </table>
        </div>
        <Pagination page={list.page} totalPages={list.totalPages} onPageChange={list.changePage} />
      </>}
  </section>;
}
