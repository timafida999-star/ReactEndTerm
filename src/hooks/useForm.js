import { useCallback, useState } from 'react';

export const useForm = (initialValues, validate) => {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const handleChange = useCallback(
    (event) => {
      const { name, value } = event.target;
      setValues((current) => {
        const next = { ...current, [name]: value };
        if (touched[name]) setErrors(validate(next));
        return next;
      });
    },
    [touched, validate]
  );

  const handleBlur = useCallback(
    (event) => {
      const { name } = event.target;
      setTouched((current) => ({ ...current, [name]: true }));
      setErrors(validate(values));
    },
    [validate, values]
  );

  const submit = useCallback(
    (onValid) => (event) => {
      event.preventDefault();
      const nextErrors = validate(values);
      setErrors(nextErrors);
      setTouched(Object.fromEntries(Object.keys(values).map((key) => [key, true])));
      if (!Object.keys(nextErrors).length) onValid(values);
    },
    [validate, values]
  );

  const fieldProps = (name) => ({ name, value: values[name], onChange: handleChange, onBlur: handleBlur });
  const visibleError = (name) => (touched[name] ? errors[name] : undefined);

  return { values, errors, setValues, fieldProps, visibleError, submit };
};
