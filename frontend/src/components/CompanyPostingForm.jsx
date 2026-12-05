import { useState } from "react";
import { Link } from "react-router";
import { createCompanyPosting, updateCompanyPosting } from "../services/companyPostingService.js";
import FormField from "./FormField.jsx";
import { postingStatusLabel } from "./formatters.js";

function toDeadlineDate(isoDate) {
  if (!isoDate) return '';
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(new Date(isoDate));
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}`;
}

export default function CompanyPostingForm({ posting, onSaved, reload, returnTo = '/sirket/ilanlar' }) {
  const isDraft = posting?.status === 'Draft';
  const isArchived = posting && posting.status !== 'Draft' && (posting.status === 'Closed' || posting.applicationDeadline && new Date(posting.applicationDeadline) <= new Date());
  const hasPublishingActions = isDraft || isArchived;
  const [fields, setFields] = useState({
    title: posting?.title || '', shortDescription: posting?.shortDescription || '', description: posting?.description || '', location: posting?.location || '',
    workArrangement: posting?.workArrangement || 'OnSite', status: posting?.status === 'Closed' ? 'Draft' : posting?.status || 'Published',
    isPaid: posting?.isPaid === true ? 'true' : 'false',
    applicationDeadline: toDeadlineDate(posting?.applicationDeadline),
    startDate: posting?.startDate || '', endDate: posting?.endDate || '',
  });
  const minimumDeadline = toDeadlineDate(new Date());
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [hasConflict, setHasConflict] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const handleChange = (event) => setFields({ ...fields, [event.target.name]: event.target.value });

  async function save(event) {
    event.preventDefault();
    if (isSaving || hasConflict) return;
    const status = isDraft ? event.nativeEvent.submitter?.value || 'Draft' : isArchived ? 'Published' : fields.status;
    setError('');
    setErrors({});
    setHasConflict(false);
    if (!['true', 'false'].includes(fields.isPaid)) {
      setErrors({ isPaid: ['Geçerli bir ücret durumu seçin.'] });
      return;
    }
    if (fields.startDate && fields.endDate && fields.endDate < fields.startDate) {
      setErrors({ endDate: ['Bitiş tarihi başlangıç tarihinden önce olamaz.'] });
      return;
    }
    if (!fields.applicationDeadline) {
      setErrors({ applicationDeadline: ['Son başvuru tarihi zorunludur.'] });
      return;
    }
    if (status === 'Published' && fields.applicationDeadline < toDeadlineDate(new Date())) {
      setErrors({ applicationDeadline: ['Son başvuru için bugün veya sonraki bir tarih seçin.'] });
      return;
    }
    setIsSaving(true);
    try {
      const body = {
        ...fields, status, title: fields.title.trim(), shortDescription: fields.shortDescription.trim(), description: fields.description.trim(),
        location: fields.location.trim() || null,
        isPaid: fields.isPaid === 'true',
        applicationDeadline: fields.applicationDeadline,
        startDate: fields.startDate || null, endDate: fields.endDate || null,
        ...(posting ? { rowVersion: posting.rowVersion } : {}),
      };
      if (posting) await updateCompanyPosting(posting.id, body);
      else await createCompanyPosting(body);
      onSaved(body.status);
    } catch (failure) {
      setError(failure.message);
      setErrors(failure.errors || {});
      setHasConflict(failure.status === 409);
    } finally { setIsSaving(false); }
  }

  return <form className="posting-form" onSubmit={save} aria-busy={isSaving}>
    <fieldset disabled={isSaving}>
      <section className="posting-form-section">
        <h2>İlan bilgileri</h2>
        <FormField name="title" label="İlan başlığı" required maxLength={200} value={fields.title} onChange={handleChange} errors={errors} />
        <FormField name="shortDescription" label="Kısa açıklama (isteğe bağlı)" maxLength={1000} multiline rows={3} value={fields.shortDescription} onChange={handleChange} errors={errors} hint="İlan kartında gösterilecek kısa tanıtım." />
        <FormField name="description" label="İlan açıklaması" required maxLength={10000} multiline rows={12} value={fields.description} onChange={handleChange} errors={errors}
          hint="İş tanımını, zorunlu ve tercih edilen nitelikleri, deneyim beklentinizi ve sosyal becerileri burada belirtin. Tercih edilen koşulları açıklamada açıkça ifade edin." />
        <div className="posting-form-grid">
          <FormField name="location" label="Konum" maxLength={250} value={fields.location} onChange={handleChange} errors={errors} />
          <FormField name="applicationDeadline" label="Son başvuru tarihi" type="date" required min={!hasPublishingActions && fields.status === 'Published' ? minimumDeadline : undefined} value={fields.applicationDeadline} onChange={handleChange} errors={errors} />
        </div>
        <div className="posting-form-grid">
          <div className="form-field"><label htmlFor="posting-work-arrangement">Çalışma biçimi</label>
            <select id="posting-work-arrangement" name="workArrangement" value={fields.workArrangement} onChange={handleChange}>
              <option value="OnSite">İş yerinde</option><option value="Hybrid">Hibrit</option><option value="Remote">Uzaktan</option>
            </select>
            {(errors.WorkArrangement || errors.workArrangement || []).map((message) => <p className="field-errors" key={message}>{message}</p>)}
          </div>
          <div className="form-field"><label htmlFor="posting-is-paid">Stajyer ücret durumu</label>
            <select id="posting-is-paid" name="isPaid" required value={fields.isPaid} onChange={handleChange}
              aria-invalid={Boolean(errors.IsPaid?.length || errors.isPaid?.length)}>
              <option value="false">Belirtilmedi</option><option value="true">Ücretli</option>
            </select>
            {(errors.IsPaid || errors.isPaid || []).map((message) => <p className="field-errors" key={message}>{message}</p>)}
          </div>
        </div>
        {!hasPublishingActions && <div className="form-field"><label htmlFor="posting-status">İlan durumu</label>
          <select id="posting-status" name="status" value={fields.status} onChange={handleChange}>
            {['Published', 'Draft'].map((status) => <option key={status} value={status}>{postingStatusLabel(status)}</option>)}
          </select>
          {(errors.Status || errors.status || []).map((message) => <p className="field-errors" key={message}>{message}</p>)}
        </div>}
      </section>
      {error && <p className="form-alert" role="alert">{error}</p>}
      {hasConflict && <><p className="muted">Güncel sürümü yüklediğinizde kaydedilmemiş düzenlemeleriniz yenilenir.</p>
        <button className="button secondary-button" type="button" onClick={reload}>Güncel ilanı yükle</button></>}
      <div className="profile-form-actions">
        {isDraft ? <>
          <button className="button primary-action" type="submit" value="Published" disabled={hasConflict}>{isSaving ? 'Kaydediliyor…' : 'Yayımla'}</button>
          <button className="button secondary-button" type="submit" value="Draft" disabled={hasConflict}>Vazgeç</button>
        </> : <button className="button primary-action" type="submit" disabled={hasConflict}>{isSaving ? 'Kaydediliyor…' : isArchived ? 'Yeniden yayımla' : posting ? 'Değişiklikleri kaydet' : 'İlanı oluştur'}</button>}
        {!isDraft && <Link className={`button secondary-button ${isSaving ? 'disabled-link' : ''}`} aria-disabled={isSaving} to={returnTo}
          onClick={(event) => { if (isSaving) event.preventDefault(); }}>Vazgeç</Link>}
      </div>
    </fieldset>
  </form>;
}
