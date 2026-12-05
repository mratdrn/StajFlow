import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import { compensationLabel, formatDate, locationLabel, postingTitle, workArrangementLabel } from "../components/formatters.js";
import Icon from "../components/Icon.jsx";
import LoadingState from "../components/LoadingState.jsx";
import Pagination from "../components/Pagination.jsx";
import StatePanel from "../components/StatePanel.jsx";
import useCompanyPostingList from "../hooks/useCompanyPostingList.js";
import { deleteCompanyDraft, getCompanyPosting } from "../services/companyPostingService.js";

export default function CompanyDraftPostingsPage() {
  const list = useCompanyPostingList({ title: 'Taslaklar', drafts: true });
  const location = useLocation();
  const [deletion, setDeletion] = useState(null);
  const [pendingId, setPendingId] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [notice, setNotice] = useState('');
  const request = useRef(null);
  useEffect(() => () => request.current?.abort(), []);

  async function beginDelete(posting) {
    if (request.current) return;
    const abort = new AbortController();
    request.current = abort;
    setPendingId(posting.id); setDeletion(null); setDeleteError(''); setNotice('');
    try {
      const current = await getCompanyPosting(posting.id, abort.signal);
      if (abort.signal.aborted) return;
      if (current.status !== 'Draft') {
        setDeleteError('Bu ilan artık taslak değil. Liste güncellendi.');
        list.reload();
      } else setDeletion({ ...current, title: postingTitle({ ...current, companyName: posting.companyName }) });
    } catch (failure) {
      if (!abort.signal.aborted) setDeleteError(failure.message);
    } finally {
      if (!abort.signal.aborted) { request.current = null; setPendingId(null); }
    }
  }

  async function confirmDelete() {
    if (!deletion || request.current) return;
    const abort = new AbortController();
    request.current = abort;
    setIsDeleting(true); setDeleteError('');
    try {
      await deleteCompanyDraft(deletion.id, deletion.rowVersion, abort.signal);
      if (abort.signal.aborted) return;
      setDeletion(null); setNotice('Taslak kalıcı olarak silindi.'); list.reload();
    } catch (failure) {
      if (abort.signal.aborted) return;
      setDeleteError(failure.message);
      if ([404, 409].includes(failure.status)) { setDeletion(null); list.reload(); }
    } finally {
      if (!abort.signal.aborted) { request.current = null; setIsDeleting(false); }
    }
  }

  return <section className="company-records-page company-drafts-page">
    <div className="posting-management-heading">
      <div><h1 className="page-title">Taslaklar</h1><p className="muted">Taslak ilanlarınızı düzenleyin, yayımlayın veya silin.</p></div>
      {!list.isLoading && !list.error && <p className="company-record-count">{list.totalCount} taslak</p>}
    </div>
    {(notice || location.state?.success) && <p className="success-notice" role="status">{notice || location.state.success}</p>}
    {deleteError && <p className="form-alert" role="alert">{deleteError}</p>}
    {list.isLoading ? <LoadingState /> : list.error ?
      <StatePanel title="Taslak ilanlar yüklenemedi" isError onRetry={list.reload}>{list.error}</StatePanel> :
      !list.totalCount ? <StatePanel title="Henüz taslak ilanınız yok">Taslak olarak kaydettiğiniz ilanlar burada görünecek.</StatePanel> : <>
        <ul className="company-draft-list">{list.items.map((posting) => <li className="company-draft-row" key={posting.id}>
          <div className="company-draft-copy">
            <h2><Link to={`/sirket/ilanlar/${posting.id}/duzenle`}>{postingTitle(posting)}</Link></h2>
            {posting.shortDescription && <p className="company-draft-description">{posting.shortDescription}</p>}
            <p className="company-draft-meta"><span>{locationLabel(posting)}</span><span>{workArrangementLabel(posting.workArrangement)}</span>
              <span>Ücret: {compensationLabel(posting.isPaid)}</span><span>Oluşturulma: {formatDate(posting.createdAt)}</span></p>
          </div>
          <div className="company-draft-actions">
            <Link className="button" to={`/sirket/ilanlar/${posting.id}/duzenle`}>Düzenlemeye devam et<Icon name="arrow" /></Link>
            <button className="company-record-delete" type="button" aria-label={`${postingTitle(posting)} taslağını sil`} title="Taslağı sil"
              aria-busy={pendingId === posting.id} disabled={pendingId !== null || isDeleting} onClick={() => beginDelete(posting)}><Icon name="trash" /></button>
          </div>
          {deletion?.id === posting.id && <div className="company-draft-delete-confirm" role="group" aria-labelledby="delete-draft-heading">
            <p id="delete-draft-heading">“{deletion.title}” taslağı kalıcı olarak silinecek. Bu işlem geri alınamaz.</p>
            <div className="profile-form-actions">
              <button className="button danger-button" type="button" disabled={isDeleting} onClick={confirmDelete}>{isDeleting ? 'Siliniyor…' : 'Taslağı sil'}</button>
              <button className="button secondary-button" type="button" disabled={isDeleting} onClick={() => setDeletion(null)}>Vazgeç</button>
            </div>
          </div>}
        </li>)}</ul>
        <Pagination page={list.page} totalPages={list.totalPages} onPageChange={list.changePage} />
      </>}
  </section>;
}
