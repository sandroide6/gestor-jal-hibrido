import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { api } from '../../services/api';
import StatusBadge from './StatusBadge';
import Spinner from './Spinner';

export default function TwoFactorSection({ token, onFlash }) {
  const [step, setStep]       = useState('idle'); // idle | setup | confirm | disable
  const [qrCode, setQrCode]   = useState('');
  const [secret, setSecret]   = useState('');
  const [code, setCode]       = useState('');
  // Activar o quitar la verificación pide la contraseña (auditoría 2026-11-26, M-5)
  const [password, setPassword] = useState('');
  const [enabled, setEnabled] = useState(null); // null = desconocido
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/users/me', { token })
      .then((d) => setEnabled(d.totp_enabled ?? false))
      .catch(() => {});
  }, [token]);

  async function handleSetup(e) {
    e?.preventDefault();
    setLoading(true);
    try {
      const data = await api.post('/auth/2fa/setup', { current_password: password }, { token });
      setQrCode(data.qrCode);
      setSecret(data.manualCode);
      setPassword('');
      setStep('setup');
    } catch (err) {
      onFlash('err', err.message);
    } finally { setLoading(false); }
  }

  async function handleEnable(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/2fa/enable', { token: code }, { token });
      setEnabled(true);
      setStep('idle');
      setCode('');
      onFlash('ok', '2FA activado. Tu cuenta ahora requiere código al iniciar sesión.');
    } catch (err) {
      onFlash('err', err.message);
    } finally { setLoading(false); }
  }

  async function handleDisable(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/2fa/disable', { token: code, current_password: password }, { token });
      setEnabled(false);
      setStep('idle');
      setCode('');
      setPassword('');
      onFlash('ok', '2FA desactivado.');
    } catch (err) {
      onFlash('err', err.message);
    } finally { setLoading(false); }
  }

  const cancel = (
    <button type="button" onClick={() => { setStep('idle'); setCode(''); setPassword(''); }} className="btn-ghost">
      Cancelar
    </button>
  );

  return (
    <section className="card" aria-labelledby="titulo-2fa">
      <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
        <h2 id="titulo-2fa" className="title-section">Verificación en dos pasos</h2>
        {enabled !== null && (
          <StatusBadge tone={enabled ? 'success' : 'neutral'}>{enabled ? 'Activada' : 'Desactivada'}</StatusBadge>
        )}
      </div>
      <p className="mb-5 max-w-prose text-ink-muted">
        Una protección extra: además de la contraseña, al entrar se pide un código de 6 números que genera una app del celular (Google Authenticator o Authy).
      </p>

      {step === 'idle' && !enabled && (
        <button type="button" onClick={() => setStep('password')} className="btn-primary">
          Activar verificación en dos pasos
        </button>
      )}

      {step === 'password' && (
        <form onSubmit={handleSetup} className="space-y-3">
          <div>
            <label htmlFor="clave-2fa" className="label">Escribe tu contraseña para continuar</label>
            <input id="clave-2fa" type="password" autoComplete="current-password" className="input max-w-sm"
              value={password} onChange={(e) => setPassword(e.target.value)} autoFocus required />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="submit" disabled={loading || !password} className="btn-primary" aria-busy={loading || undefined}>
              {loading && <Spinner />}
              {loading ? 'Preparando…' : 'Continuar'}
            </button>
            {cancel}
          </div>
        </form>
      )}

      {step === 'idle' && enabled && (
        <button type="button" onClick={() => setStep('disable')} className="btn-danger-outline">
          Desactivar verificación en dos pasos
        </button>
      )}

      {step === 'setup' && (
        <ol className="space-y-5">
          <li>
            <p className="font-semibold">1. Escanea este código con la app del celular</p>
            {qrCode && (
              <img src={qrCode} alt="Código QR para configurar la verificación en dos pasos" className="mt-3 h-48 w-48 rounded-md border border-line bg-white p-2" />
            )}
            <details className="mt-3">
              <summary className="link cursor-pointer">¿No puedes escanearlo? Escribe el código a mano</summary>
              <p className="mt-2 select-all break-all rounded-md border border-line bg-sunken p-3 font-mono">{secret}</p>
            </details>
          </li>
          <li>
            <label htmlFor="codigo-activar" className="font-semibold">2. Escribe el código de 6 números que muestra la app</label>
            <form onSubmit={handleEnable} className="mt-2 flex flex-wrap items-center gap-2">
              <input
              id="codigo-activar" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="\d{6}" maxLength={6}
              className="input w-40 text-center font-mono text-lg tracking-[0.3em]"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
              autoFocus required
            />
              <button type="submit" disabled={loading || code.length !== 6} className="btn-primary" aria-busy={loading || undefined}>
                {loading && <Spinner />}
                {loading ? 'Verificando…' : 'Confirmar y activar'}
              </button>
              {cancel}
            </form>
          </li>
        </ol>
      )}

      {step === 'disable' && (
        <div>
          <form onSubmit={handleDisable} className="space-y-3">
            <div>
              <label htmlFor="clave-desactivar" className="label">Tu contraseña</label>
              <input id="clave-desactivar" type="password" autoComplete="current-password" className="input max-w-sm"
                value={password} onChange={(e) => setPassword(e.target.value)} autoFocus required />
            </div>
            <label htmlFor="codigo-desactivar" className="font-semibold">Y el código que muestra la app</label>
            <div className="flex flex-wrap items-center gap-2">
            <input
              id="codigo-desactivar" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="\d{6}" maxLength={6}
              className="input w-40 text-center font-mono text-lg tracking-[0.3em]"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
              required
            />
            <button type="submit" disabled={loading || code.length !== 6 || !password} className="btn-danger" aria-busy={loading || undefined}>
              {loading && <Spinner />}
              {loading ? 'Verificando…' : 'Desactivar'}
            </button>
            {cancel}
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
TwoFactorSection.propTypes = {
  token: PropTypes.string.isRequired,
  onFlash: PropTypes.func.isRequired,
};
