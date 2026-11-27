import { useAuth } from '../../contexts/AuthContext';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

import PlayerIcon from '../icons/PlayerIcon';
import FormField from './FormField';
import ActionButton from '../shared/ActionButton';
import Brand from '../shared/Brand';
import ScrollArea from '../shared/ScrollArea';
import LoginWaveform from '../audio/LoginWaveform';

export default function AuthForm({ mode }) {
  const signingUp = mode === 'signup';
  const navigate = useNavigate();
  const location = useLocation();
  const { continueAsGuest, authenticate } = useAuth();
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [fields, setFields] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const definitions = [
    ...(signingUp
      ? [
          {
            name: 'name',
            label: 'What should we call you?',
            type: 'text',
            placeholder: 'Your name',
            autoComplete: 'name',
          },
        ]
      : []),
    {
      name: 'email',
      label: 'Email address',
      type: 'email',
      placeholder: 'name@example.com',
      autoComplete: 'email',
    },
    {
      name: 'password',
      label: 'Password',
      type: passwordVisible ? 'text' : 'password',
      placeholder: signingUp ? 'At least 8 characters' : 'Your password',
      autoComplete: signingUp ? 'new-password' : 'current-password',
    },
    ...(signingUp
      ? [
          {
            name: 'confirmPassword',
            label: 'Confirm password',
            type: passwordVisible ? 'text' : 'password',
            placeholder: 'Enter your password again',
            autoComplete: 'new-password',
          },
        ]
      : []),
  ];
  function returnToMusic() {
    const from = location.state?.from;
    navigate(
      typeof from === 'string' && from.startsWith('/') && !from.startsWith('//')
        ? from
        : '/',
      { replace: true },
    );
  }
  function enterPreview() {
    continueAsGuest();
    navigate('/preview', { replace: true });
  }
  async function submit(event) {
    event.preventDefault();
    if (signingUp && !fields.name.trim()) {
      setError('Enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.trim())) {
      setError('Enter a valid email address.');
      return;
    }
    if (fields.password.length < 8) {
      setError('Use a password with at least 8 characters.');
      return;
    }
    if (signingUp && fields.password !== fields.confirmPassword) {
      setError('Your passwords do not match.');
      return;
    }
    setPending(true);
    setError('');
    try {
      await authenticate(mode, fields);
      returnToMusic();
    } catch (failure) {
      setError(failure.message);
    } finally {
      setPending(false);
    }
  }
  return (
    <ScrollArea className="relative isolate h-dvh bg-linear-to-b from-spotify-gray to-spotify-black to-65% text-spotify-silver">
      {<LoginWaveform />}
      <header className="relative z-10 flex items-center justify-between gap-6 bg-spotify-black px-5 py-3 md:px-10 md:py-7">
        <Brand />
      </header>
      <main className="relative z-10 px-4 py-6 md:pt-8 md:pb-16">
        <div className="mx-auto w-full max-w-[650px] rounded-lg px-2 py-5 md:bg-spotify-dark md:px-8 md:py-5">
          <h1 className="mx-auto mb-4 max-w-[420px] text-center text-[clamp(30px,5vw,42px)] leading-[1.15] font-extrabold tracking-tight">
            {signingUp ? 'Sign up to start listening' : 'Log in to Lucasfy'}
          </h1>
          <form
            onSubmit={submit}
            noValidate
            className="mx-auto flex max-w-[340px] flex-col gap-3"
            aria-label={signingUp ? 'Create account' : 'Log in'}
          >
            {definitions.map((field) => (
              <FormField
                key={field.name}
                {...field}
                id={`account-${field.name}`}
                value={fields[field.name]}
                disabled={pending}
                onChange={(event) =>
                  setFields((previous) => ({
                    ...previous,
                    [field.name]: event.target.value,
                  }))
                }
                trailing={
                  field.name === 'password' && (
                    <button
                      type="button"
                      className="cursor-pointer p-1.5 text-spotify-silver"
                      onClick={() => setPasswordVisible((value) => !value)}
                      aria-label={passwordVisible ? 'Hide password' : 'Show password'}
                      aria-pressed={passwordVisible}
                    >
                      <PlayerIcon name="eye" />
                    </button>
                  )
                }
              />
            ))}
            {error && (
              <p role="alert" className="text-sm text-spotify-silver">
                {error}
              </p>
            )}
            <ActionButton type="submit" disabled={pending} className="w-full">
              {pending ? 'Please wait…' : signingUp ? 'Sign up' : 'Log in'}
            </ActionButton>
            <ActionButton
              type="button"
              variant="secondary"
              onClick={enterPreview}
              disabled={pending}
              className="w-full"
            >
              Continue as guest
            </ActionButton>
          </form>
          <div className="mt-4 border-t border-spotify-highlight pt-4 text-center text-sm leading-7 text-spotify-silver">
            <span>
              {signingUp ? 'Already have an account?' : "Don't have an account?"}
            </span>{' '}
            <Link
              className="underline hover:text-spotify-green-bright"
              to={signingUp ? '/login' : '/signup'}
            >
              {signingUp ? 'Log in here' : 'Sign up for Lucasfy'}
            </Link>
          </div>
        </div>
        <div className="text-center">
          <p className="bg-linear-to-r from-spotify-green-bright via-white to-spotify-green-bright bg-[length:200%_100%] bg-clip-text text-transparent animate-shine">
            This project was built for educational purposes.
          </p>
        </div>
      </main>
    </ScrollArea>
  );
}
