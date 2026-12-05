import { useState } from "react";

const sortOptions = {
  ScoreDesc: 'Puan: yüksekten düşüğe',
  ScoreAsc: 'Puan: düşükten yükseğe',
};
export const compatibilityFilterKeys = ['sort', 'minScore', 'maxScore'];

export function readCompatibilityFilters(parameters) {
  function readOption(name, options) {
    const value = parameters.get(name);
    return value && Object.hasOwn(options, value) ? value : '';
  }
  function readScore(name) {
    const value = parameters.get(name);
    return value && /^\d{1,3}(\.\d{1,2})?$/.test(value) && Number(value) <= 100 ? value : '';
  }
  const minScore = readScore('minScore');
  const maxScore = readScore('maxScore');
  const isRangeValid = !(minScore && maxScore && Number(minScore) > Number(maxScore));
  return {
    sort: readOption('sort', sortOptions),
    minScore: isRangeValid ? minScore : '',
    maxScore: isRangeValid ? maxScore : '',
  };
}

function SelectField({ name, label, options, placeholder, value }) {
  const id = `company-application-${name}`;
  return <div className="form-field">
    <label htmlFor={id}>{label}</label>
    <select id={id} name={name} defaultValue={value}>
      <option value="">{placeholder}</option>
      {Object.entries(options).map(([key, text]) => <option key={key} value={key}>{text}</option>)}
    </select>
  </div>;
}

export default function CompanyCompatibilityFilters({ active, onApply, onClear }) {
  const [error, setError] = useState('');

  function apply(event) {
    event.preventDefault();
    setError('');
    const fields = new FormData(event.currentTarget);
    const next = Object.fromEntries(compatibilityFilterKeys.map((name) => [name, fields.get(name)]));
    if (next.minScore && next.maxScore && Number(next.minScore) > Number(next.maxScore)) {
      setError('En düşük puan, en yüksek puandan büyük olamaz.');
      return;
    }
    for (const name of ['minScore', 'maxScore']) {
      if (next[name] !== '') next[name] = String(Number(next[name]));
    }
    onApply(next);
  }

  return <form className="compatibility-filter-form" aria-label="Uyumluluk filtreleri" onSubmit={apply}>
    <div className="compatibility-filter-fields">
      <SelectField name="sort" label="Sıralama" options={sortOptions} placeholder="En yeni başvuru" value={active.sort} />
      <div className="form-field">
        <label htmlFor="min-compatibility-score">En düşük puan</label>
        <input id="min-compatibility-score" name="minScore" type="number" min="0" max="100" step="0.01" defaultValue={active.minScore} />
      </div>
      <div className="form-field">
        <label htmlFor="max-compatibility-score">En yüksek puan</label>
        <input id="max-compatibility-score" name="maxScore" type="number" min="0" max="100" step="0.01" defaultValue={active.maxScore} />
      </div>
      <div className="compatibility-filter-submit">
        <button className="button primary-action" type="submit">Uygula</button>
        <button className="button secondary-button" type="button" onClick={(event) => {
          setError('');
          for (const name of compatibilityFilterKeys) event.currentTarget.form.elements.namedItem(name).value = '';
          onClear();
        }}>Temizle</button>
      </div>
    </div>
    {error && <p className="form-alert" role="alert">{error}</p>}
  </form>;
}
