import { FormEvent, useState } from 'react';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import { Button } from '../../components/Button';
import { getMessages, type Locale } from '../../i18n';

type LoginPageProps = {
  locale?: Locale;
  onSuccess: (password: string) => Promise<void> | void;
  error?: string | null;
};

export function LoginPage({ locale = 'zh', onSuccess, error: externalError }: LoginPageProps) {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const text = getMessages(locale);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!password.trim()) {
      setError(text.login.passwordRequired);
      return;
    }

    setError(null);
    await onSuccess(password.trim());
  };

  return (
    <main className="auth-main">
      <div className="auth-card">
        <div className="auth-intro">
          <span className="auth-intro__label">BDMV / ISO → MKV</span>
          <p className="auth-intro__title">{text.workbench.loginTitle}</p>
          <p className="auth-intro__description">{text.workbench.loginDescription}</p>
          <span className="auth-intro__disc" aria-hidden="true" />
        </div>
        <form onSubmit={handleSubmit} className="auth-form">
          <div>
            <h1>{text.login.title}</h1>
            <p className="auth-form__hint">{text.workbench.loginHint}</p>
          </div>
          <div>
            <label htmlFor="password" className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
              {text.login.passwordLabel}
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder={text.login.passwordPlaceholder}
                className="w-full h-10 rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 pl-3 pr-10 text-base sm:text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-3 focus:ring-blue-500/15 dark:focus:ring-blue-400/20 focus:outline-none transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                aria-label={showPassword ? text.login.hidePassword : text.login.showPassword}
                className="absolute right-0 top-0 grid h-10 w-10 place-items-center rounded-md text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 focus-visible:outline-2 focus-visible:outline-blue-500 cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
          {error ? (
            <p className="text-xs text-red-600 dark:text-red-400" role="alert">
              {error}
            </p>
          ) : null}
          {externalError ? (
            <p className="text-xs text-red-600 dark:text-red-400" role="alert">
              {externalError}
            </p>
          ) : null}
          <Button type="submit" className="w-full h-11">
            {text.login.continueButton}
            <ArrowRight size={16} aria-hidden="true" />
          </Button>
        </form>
      </div>
    </main>
  );
}
