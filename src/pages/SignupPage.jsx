import { useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { clearAuthError, signup } from '../store/slices/authSlice';
import { useForm } from '../hooks/useForm';
import { passwordRules, validateSignup } from '../utils/validation';
import FormField from '../components/FormField';
import { useToast } from '../hooks/useToast';

const SignupPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const { pending, error } = useSelector((state) => state.auth);
  const { values, fieldProps, visibleError, submit } = useForm(
    { displayName: '', email: '', password: '', confirmPassword: '' },
    validateSignup
  );

  useEffect(() => () => dispatch(clearAuthError()), [dispatch]);

  const onSubmit = async (form) => {
    const result = await dispatch(signup({ displayName: form.displayName.trim(), email: form.email.trim(), password: form.password }));
    if (signup.fulfilled.match(result)) {
      toast.success('Career started', 'You have $25,000. Visit the dealership to buy your first car.');
      navigate(location.state?.from?.pathname || '/dealership', { replace: true });
    }
  };

  return (
    <div className="container section auth-page">
      <form className="auth-card panel" onSubmit={submit(onSubmit)} noValidate>
        <p className="eyebrow">New racer</p>
        <h1>Sign up</h1>
        {error && <p className="form-error" role="alert">{error}</p>}
        <FormField
          label="Racer name"
          error={visibleError('displayName')}
          hint="Shown on your profile, 3–20 characters."
          render={(props) => <input type="text" autoComplete="nickname" {...props} {...fieldProps('displayName')} />}
        />
        <FormField label="Email" error={visibleError('email')} render={(props) => <input type="email" autoComplete="email" {...props} {...fieldProps('email')} />} />
        <FormField
          label="Password"
          error={visibleError('password')}
          render={(props) => <input type="password" autoComplete="new-password" {...props} {...fieldProps('password')} />}
        >
          <ul className="password-rules" aria-label="Password requirements">
            {passwordRules.map((rule) => (
              <li key={rule.key} className={rule.test(values.password) ? 'is-met' : ''}>
                {rule.label}
              </li>
            ))}
          </ul>
        </FormField>
        <FormField
          label="Confirm password"
          error={visibleError('confirmPassword')}
          render={(props) => <input type="password" autoComplete="new-password" {...props} {...fieldProps('confirmPassword')} />}
        />
        <button type="submit" className="button button-primary button-block" disabled={pending}>
          {pending ? 'Creating account…' : 'Create account'}
        </button>
        <p className="muted small center">
          Already racing? <Link to="/login">Log in</Link>
        </p>
      </form>
    </div>
  );
};

export default SignupPage;
