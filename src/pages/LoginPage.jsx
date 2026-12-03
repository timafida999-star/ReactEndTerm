import { useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { clearAuthError, login } from '../store/slices/authSlice';
import { useForm } from '../hooks/useForm';
import { validateLogin } from '../utils/validation';
import FormField from '../components/FormField';

const LoginPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { pending, error } = useSelector((state) => state.auth);
  const { fieldProps, visibleError, submit } = useForm({ email: '', password: '' }, validateLogin);
  const from = location.state?.from?.pathname || '/garage';

  useEffect(() => () => dispatch(clearAuthError()), [dispatch]);

  const onSubmit = async (values) => {
    const result = await dispatch(login({ email: values.email.trim(), password: values.password }));
    if (login.fulfilled.match(result)) navigate(from, { replace: true });
  };

  return (
    <div className="container section auth-page">
      <form className="auth-card panel" onSubmit={submit(onSubmit)} noValidate>
        <p className="eyebrow">Welcome back</p>
        <h1>Log in</h1>
        {location.state?.from && <p className="notice">Log in to open that page.</p>}
        {error && <p className="form-error" role="alert">{error}</p>}
        <FormField label="Email" error={visibleError('email')} render={(props) => <input type="email" autoComplete="email" {...props} {...fieldProps('email')} />} />
        <FormField
          label="Password"
          error={visibleError('password')}
          render={(props) => <input type="password" autoComplete="current-password" {...props} {...fieldProps('password')} />}
        />
        <button type="submit" className="button button-primary button-block" disabled={pending}>
          {pending ? 'Logging in…' : 'Log in'}
        </button>
        <p className="muted small center">
          No account yet? <Link to="/signup" state={location.state}>Sign up</Link>
        </p>
      </form>
    </div>
  );
};

export default LoginPage;
