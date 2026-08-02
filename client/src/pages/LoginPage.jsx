import { useForm } from 'react-hook-form';
import { useDispatch } from 'react-redux';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useLoginMutation } from '../features/auth/authApi';
import { setCredentials } from '../features/auth/authSlice';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';

export default function LoginPage() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();
  const [login, { isLoading, error }] = useLoginMutation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  async function onSubmit(values) {
    try {
      const { data } = await login(values).unwrap();
      dispatch(setCredentials(data));
      const redirectTo = location.state?.from?.pathname ?? (data.user.role === 'admin' ? '/admin' : '/');
      navigate(redirectTo, { replace: true });
    } catch {
      // surfaced via the `error` state from useLoginMutation below
    }
  }

  return (
    <div className="mx-auto flex max-w-sm flex-col gap-6 py-12">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-slate-900">Welcome back</h1>
        <p className="mt-1 text-sm text-slate-500">Log in to your account</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <Input
          label="Email"
          type="email"
          id="email"
          {...register('email', { required: 'Email is required' })}
          error={errors.email?.message}
        />
        <Input
          label="Password"
          type="password"
          id="password"
          {...register('password', { required: 'Password is required' })}
          error={errors.password?.message}
        />

        {error && (
          <p className="text-sm text-rose-600">{error.data?.message ?? 'Login failed'}</p>
        )}

        <Button type="submit" disabled={isLoading} className="w-full">
          {isLoading ? 'Logging in…' : 'Log in'}
        </Button>
      </form>

      <p className="text-center text-sm text-slate-500">
        Don't have an account?{' '}
        <Link to="/register" className="font-medium text-indigo-600 hover:underline">
          Sign up
        </Link>
      </p>

      <div className="rounded-lg bg-slate-100 p-3 text-xs text-slate-500">
        Demo — Admin: admin@merchstore.com / Admin@12345 · Customer: customer@merchstore.com / Customer@12345
      </div>
    </div>
  );
}
