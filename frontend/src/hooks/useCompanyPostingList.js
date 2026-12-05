import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { getMyPostings } from "../services/companyPostingService.js";

export default function useCompanyPostingList({ title, archived, drafts = false }) {
  const [postings, setPostings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [parameters, setParameters] = useSearchParams();

  useEffect(() => {
    document.title = `${title} | StajFlow`;
    const abort = new AbortController();
    setIsLoading(true);
    setError('');
    getMyPostings(abort.signal, archived).then((data) => {
      if (!abort.signal.aborted) setPostings(data.filter((posting) => drafts ? posting.status === 'Draft' : posting.status !== 'Draft'));
    }).catch((failure) => {
      if (!abort.signal.aborted) setError(failure.message);
    }).finally(() => { if (!abort.signal.aborted) setIsLoading(false); });
    return () => abort.abort();
  }, [title, archived, drafts, attempt]);

  const requestedPage = Number(parameters.get('page') || 1);
  const totalPages = Math.ceil(postings.length / 5);
  const page = Math.min(Math.max(1, totalPages), Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1);

  function changePage(nextPage) {
    const next = new URLSearchParams(parameters);
    next.set('page', String(nextPage));
    setParameters(next);
    document.querySelector('.company-records-page')?.scrollIntoView({ block: 'start' });
  }

  return {
    items: postings.slice((page - 1) * 5, page * 5), totalCount: postings.length,
    isLoading, error, page, totalPages, changePage, reload: () => setAttempt((value) => value + 1),
  };
}
