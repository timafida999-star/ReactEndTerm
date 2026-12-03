import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PAGE_SIZES, CAR_SORT_FIELDS } from '../api/schemas';
import { carsService } from '../services/carsService';

const LIST_KEYS = ['class', 'drivetrain', 'body'];
const VALUE_KEYS = ['q', 'make', 'country', 'minPrice', 'maxPrice', 'minHp'];
const DEFAULTS = { sort: 'price', order: 'asc', page: 1, limit: 12 };

const positiveInt = (raw, fallback) => {
  const value = Number.parseInt(raw, 10);
  return Number.isInteger(value) && value > 0 ? value : fallback;
};

export const useCarFilters = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters = useMemo(() => {
    const result = {};
    VALUE_KEYS.forEach((key) => {
      result[key] = searchParams.get(key) || '';
    });
    LIST_KEYS.forEach((key) => {
      result[key] = (searchParams.get(key) || '').split(',').filter(Boolean);
    });
    const sort = searchParams.get('sort');
    result.sort = CAR_SORT_FIELDS.includes(sort) ? sort : DEFAULTS.sort;
    result.order = searchParams.get('order') === 'desc' ? 'desc' : 'asc';
    result.page = positiveInt(searchParams.get('page'), DEFAULTS.page);
    const limit = positiveInt(searchParams.get('limit'), DEFAULTS.limit);
    result.limit = PAGE_SIZES.includes(limit) ? limit : DEFAULTS.limit;
    return result;
  }, [searchParams]);

  const requestKey = useMemo(() => carsService.buildListUrl(filters), [filters]);

  const update = useCallback(
    (changes, { resetPage = true, replace = false } = {}) => {
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current);
          Object.entries(changes).forEach(([key, value]) => {
            const serialized = Array.isArray(value) ? value.join(',') : String(value ?? '');
            const isDefault = DEFAULTS[key] !== undefined && String(DEFAULTS[key]) === serialized;
            if (!serialized || isDefault) next.delete(key);
            else next.set(key, serialized);
          });
          if (resetPage && !('page' in changes)) next.delete('page');
          return next;
        },
        { replace }
      );
    },
    [setSearchParams]
  );

  const toggleListValue = useCallback(
    (key, value) => {
      const current = filters[key];
      update({ [key]: current.includes(value) ? current.filter((item) => item !== value) : [...current, value] });
    },
    [filters, update]
  );

  const reset = useCallback(() => setSearchParams(new URLSearchParams()), [setSearchParams]);

  const activeCount = useMemo(
    () => VALUE_KEYS.filter((key) => key !== 'q' && filters[key]).length + LIST_KEYS.reduce((sum, key) => sum + filters[key].length, 0),
    [filters]
  );

  return { filters, requestKey, update, toggleListValue, reset, activeCount };
};
