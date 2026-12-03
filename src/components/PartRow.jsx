import { LEVEL_NAMES, MAX_LEVEL, partLevelCost } from '../logic/parts';
import { money } from '../utils/format';

const PartRow = ({ part, installed, selected, carClass, onChange, disabled }) => (
  <div className="part-row">
    <div className="part-info">
      <strong>{part.label}</strong>
      <span className="muted small">{part.description}</span>
    </div>
    <div className="part-levels" role="radiogroup" aria-label={`${part.label} level`}>
      {LEVEL_NAMES.map((name, level) => {
        const locked = level < installed;
        return (
          <button
            key={name}
            type="button"
            role="radio"
            aria-checked={selected === level}
            className={`level ${level <= installed ? 'is-installed' : ''} ${level <= selected ? 'is-selected' : ''}`}
            disabled={disabled || locked}
            onClick={() => onChange(part.key, level)}
            title={level > installed ? `${name}: ${money(partLevelCost(carClass, level))}` : name}
          >
            <span>{name}</span>
            {level > installed && <small>{money(partLevelCost(carClass, level))}</small>}
          </button>
        );
      })}
    </div>
    <span className="part-state muted small">{installed === MAX_LEVEL ? 'Maxed' : `Installed: ${LEVEL_NAMES[installed]}`}</span>
  </div>
);

export default PartRow;
