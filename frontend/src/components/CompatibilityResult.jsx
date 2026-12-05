import { useId } from "react";
import { compatibilityScore, scoreBadgeStyle } from "./compatibilityLabels.js";

function UnavailableResult({ result, snapshot }) {
  switch (result?.unavailableReason) {
    case 'AnalysisPending':
      return snapshot ? <p>Başvuru sırasında gerekli analiz henüz tamamlanmamıştı.</p>
        : <p role="status"><strong>Analiz devam ediyor.</strong> Analiz tamamlandığında uyumluluk sonucu güncellenir.</p>;
    case 'AnalysisFailed':
      return <p>{snapshot ? 'Başvuru sırasında gerekli analiz tamamlanamamıştı.' : 'CV veya ilan analizi başarısız oldu.'}</p>;
    case 'NoMeasurableCriteria':
      return <p>İlanda puanlanabilecek bir koşul bulunamadı.</p>;
    default:
      return <p>{snapshot
        ? result ? 'Başvuru sırasında gerekli analiz bilgileri bulunmuyordu.' : 'Bu başvuru için kayıtlı bir değerlendirme bulunmuyor.'
        : result?.resumeId ? 'Güncel şemaya uygun CV ve ilan analizi gerekiyor. İlgili analizleri yeniden başlatın.' : 'Uyumluluğu görmek için bir PDF özgeçmiş yükleyin.'}</p>;
  }
}

function criterionDescription(item) {
  const description = item.description?.trim();
  const department = item.category === 'Education' && description?.match(/^Bölüm:\s*(.+)$/iu);
  return department ? `${department[1]} koşulu` : description;
}

function CompactSummary({ result, score, criteria, heading, snapshot, audience }) {
  if (score === null) return <p className="compatibility-unavailable">Uyumluluk hesaplanamadı</p>;

  const required = criteria.filter((item) => item.type === 'Required' && item.matchStatus === 'NoEvidence');
  const preferred = criteria.filter((item) => item.type === 'Preferred' && item.matchStatus === 'NoEvidence');
  const missing = [...new Set([...required, ...preferred].map(criterionDescription).filter(Boolean))];
  const both = required.length > 0 && preferred.length > 0;
  const warning = both ? 'Kriterlerin tamamı CV’de doğrulanamadı.'
    : required.length ? 'Zorunlu kriterlerin tamamı CV’de doğrulanamadı.'
    : preferred.length ? 'Tercih edilen kriterlerin tamamı CV’de doğrulanamadı.' : null;
  const introduction = audience === 'company' || both ? 'İlan beklentilerinden' : required.length ? 'İlan gereksinimlerinden' : 'İlan tercihlerinden';
  const names = new Intl.ListFormat('tr-TR', { style: 'long', type: 'conjunction' }).format(missing);
  const source = audience === 'company' ? 'adayın CV’sinde' : 'CV’nizde';
  const closing = audience === 'company' ? '' : ' Başvurunuzda bol şans!';
  const explanation = missing.length
    ? `${introduction} ${names} için ${source} yeterli kanıt bulunamadı.${closing}`
    : criteria.length
    ? `İlanın zorunlu ve tercih edilen kriterlerinde doğrulanamayan bir koşul bulunmuyor.${closing}`
    : (snapshot ? result?.data?.socialIndicators : result?.socialIndicators)?.length
    ? `Bu ilanda zorunlu veya tercih edilen kriter bulunmuyor. Uyumluluk puanı sosyal beceri beklentilerine göre hesaplandı.${closing}`
    : `İlanın değerlendirilen kriterleri için doğrulanamayan bir koşul bulunmuyor.${closing}`;

  if (audience === 'company') return <div className="compatibility-summary-copy">
    <h2 id={heading}>Değerlendirme ayrıntıları</h2>
    <p className="compatibility-summary-description">{explanation} Uyumluluk skoru {score} olarak hesaplandı.</p>
  </div>;

  return <div className="compatibility-score-summary">
    <p className="posting-compatibility compatibility-summary-score" style={scoreBadgeStyle(result.score)}>{score}</p>
    <div className="compatibility-summary-copy">
      <h2 id={heading}>{snapshot ? 'Başvuru anındaki uyumluluk' : 'İlanla uyumluluğunuz'}</h2>
      {warning && <p className="compatibility-warning">{warning}</p>}
      <p className="compatibility-summary-description">{explanation}</p>
      {snapshot && <p className="compatibility-snapshot-note">Başvuru anında kaydedilmiştir; sonraki CV ve ilan değişikliklerinden etkilenmez.</p>}
    </div>
  </div>;
}

export default function CompatibilityResult({ result, snapshot = false, audience = 'student', children }) {
  const heading = useId();
  const score = compatibilityScore(result);
  const criteria = snapshot ? result?.data?.criteria || [] : [...(result?.required || []), ...(result?.preferred || [])];
  return <section className={`compatibility-panel compatibility-panel-compact${score !== null ? ' compatibility-panel-scored' : ''}`} aria-labelledby={heading}>
    {score === null && <h2 id={heading}>{audience === 'company' ? 'Değerlendirme ayrıntıları' : snapshot ? 'Başvuru anındaki uyumluluk' : 'İlanla uyumluluğunuz'}</h2>}
    <CompactSummary result={result} score={score} criteria={criteria} heading={heading} snapshot={snapshot} audience={audience} />
    {score === null && <UnavailableResult result={result} snapshot={snapshot} />}
    {children}
  </section>;
}
