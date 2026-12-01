import CompanyAvatar from "./CompanyAvatar.jsx";
import { Link } from "react-router";
import Icon from "./Icon.jsx";
import { compensationLabel, formatDate, locationLabel, postingTitle, workArrangementLabel } from "./formatters.js";
import PostingCompatibilityBadge from "./PostingCompatibilityBadge.jsx";

export default function InternshipPostingCard({ posting, compatibilityScope }) {
  const title = postingTitle(posting);
  return (
    <article className="posting-card">
      <div className="card-top">
        <div className="card-company">
          <CompanyAvatar name={posting.companyName} logoUrl={posting.companyLogoUrl} />
          <p className="company-name">{posting.companyName}</p>
        </div>
        {compatibilityScope && <PostingCompatibilityBadge key={compatibilityScope} postingId={posting.id} />}
      </div>
      <h3><Link to={`/staj-ilanlari/${posting.id}`}>{title}</Link></h3>
      {posting.shortDescription && <p className="posting-short-description">{posting.shortDescription}</p>}
      <div className="card-meta">
        <span><Icon name="pin" />{locationLabel(posting)}</span>
        <span><Icon name="briefcase" />{workArrangementLabel(posting.workArrangement)}</span>
        {typeof posting.isPaid === 'boolean' && <span><Icon name="banknote" />{compensationLabel(posting.isPaid)}</span>}
      </div>
      <div className="card-footer">
        <span className="deadline"><Icon name="clock" />{posting.applicationDeadline ? `Son başvuru: ${formatDate(posting.applicationDeadline)}` : 'Son başvuru tarihi belirtilmemiş'}</span>
        <Link className="detail-link" to={`/staj-ilanlari/${posting.id}`} aria-label={`İlan ayrıntıları: ${title}`}>Ayrıntıları gör <Icon name="arrow" /></Link>
      </div>
    </article>
  );
}

