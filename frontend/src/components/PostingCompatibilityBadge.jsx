import { useCallback } from "react";
import usePollingQuery from "../hooks/usePollingQuery.js";
import { getPostingCompatibility } from "../services/internshipPostingService.js";
import { compatibilityScore, scoreBadgeStyle } from "./compatibilityLabels.js";

function isPending(result) {
  return result?.unavailableReason === 'AnalysisPending';
}

export default function PostingCompatibilityBadge({ postingId }) {
  const load = useCallback((signal) => getPostingCompatibility(postingId, null, signal), [postingId]);
  const { value: result, isLoading, failed } = usePollingQuery(load, isPending);
  const score = compatibilityScore(result);
  let label = 'Hesaplanamadı';
  let description = 'Uyumluluk henüz hesaplanamıyor. Ayrıntıları görüntüleyebilirsiniz.';

  if (isLoading) {
    label = 'Yükleniyor…';
    description = 'Favori özgeçmişiniz için uyumluluk sonucu yükleniyor.';
  } else if (failed) {
    label = 'Alınamadı';
    description = 'Uyumluluk sonucu alınamadı. İlan ayrıntılarından tekrar deneyebilirsiniz.';
  } else if (score !== null) {
    label = score;
    description = `Favori özgeçmişinize göre uyumluluk: ${score}`;
  } else if (!result?.resumeId) {
    label = 'CV gerekli';
    description = 'Uyumluluk için hesabınıza bir PDF özgeçmiş yükleyin.';
  } else if (isPending(result)) {
    label = 'Analiz bekleniyor';
    description = 'CV veya ilan analizi tamamlandığında skor gösterilecek.';
  } else if (result.unavailableReason === 'InsufficientData') {
    label = 'Analiz gerekli';
    description = 'Uyumluluk için CV ve ilan analizlerinin hazır olması gerekiyor.';
  }

  return <div className="posting-compatibility"
    style={scoreBadgeStyle(score !== null ? result.score : 0)}
    title={description} aria-label={score !== null ? description : `${label}. ${description}`} role="status">
    <strong className="posting-compatibility-score" aria-hidden="true">
      {score ?? '%...'}
    </strong>
  </div>;
}
