import { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { api } from '../services/api';

// Botón oficial "Continuar con Google" (Google Identity Services). Se usa el botón que
// dibuja Google —no uno propio— porque así lo piden sus guías de marca y porque así el
// ingreso funciona también con FedCM en los navegadores que bloquean cookies de terceros.
//
// Flujo: el backend dice si está activado (GET /auth/google/config). Si lo está, se
// carga el script de Google solo entonces, y al elegir la cuenta Google entrega un
// comprobante (credential) que se pasa a `onCredential`; el backend lo verifica. Si el
// usuario cierra la ventana de Google sin elegir cuenta, Google no llama al callback y
// no pasa nada: puede volver a intentarlo.
export const GSI_SRC = 'https://accounts.google.com/gsi/client';

let scriptPromise = null;
export function loadGoogleScript() {
  if (typeof window !== 'undefined' && window.google?.accounts?.id) return Promise.resolve(window.google);
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = GSI_SRC;
    s.async = true;
    s.defer = true;
    s.onload = () => (window.google?.accounts?.id ? resolve(window.google) : reject(new Error('gsi')));
    s.onerror = () => { scriptPromise = null; reject(new Error('gsi')); };
    document.head.appendChild(s);
  });
  return scriptPromise;
}

export function _resetGoogleScriptForTests() { scriptPromise = null; }

function useOnline() {
  const [online, setOnline] = useState(typeof navigator === 'undefined' ? true : navigator.onLine !== false);
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);
  return online;
}

export default function GoogleSignInButton({ onCredential, disabled = false }) {
  const [status, setStatus] = useState('checking'); // checking | ready | disabled | error
  const [clientId, setClientId] = useState(null);
  const containerRef = useRef(null);
  const callbackRef = useRef(onCredential);
  const online = useOnline();

  useEffect(() => { callbackRef.current = onCredential; }, [onCredential]);

  // 1. ¿Está activado en el servidor?
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const cfg = await api.get('/auth/google/config');
        if (!alive) return;
        if (cfg?.enabled && cfg.clientId) { setClientId(cfg.clientId); setStatus('loading'); }
        else setStatus('disabled');
      } catch {
        if (alive) setStatus('disabled'); // sin servidor no hay ingreso con Google; la clave sigue
      }
    })();
    return () => { alive = false; };
  }, []);

  // 2. Cargar el script y dibujar el botón (solo con conexión).
  useEffect(() => {
    if (!clientId || !online) return undefined;
    let alive = true;
    loadGoogleScript()
      .then((google) => {
        if (!alive || !containerRef.current) return;
        google.accounts.id.initialize({
          client_id: clientId,
          callback: (response) => { if (response?.credential) callbackRef.current(response.credential); },
          auto_select: false,
          cancel_on_tap_outside: true,
          ux_mode: 'popup',
          use_fedcm_for_button: true,
          itp_support: true,
        });
        const width = Math.min(400, Math.max(200, Math.floor(containerRef.current.offsetWidth || 400)));
        google.accounts.id.renderButton(containerRef.current, {
          type: 'standard', theme: 'outline', size: 'large', text: 'continue_with',
          shape: 'rectangular', logo_alignment: 'center', width, locale: 'es',
        });
        setStatus('ready');
      })
      .catch(() => { if (alive) setStatus('error'); });
    return () => { alive = false; };
  }, [clientId, online]);

  if (status === 'checking' || status === 'disabled') return null;

  return (
    <div className="space-y-3" data-testid="google-signin">
      <div className="flex items-center gap-3 text-[0.9375rem] text-ink-muted" aria-hidden="true">
        <span className="h-px flex-1 bg-line" />o<span className="h-px flex-1 bg-line" />
      </div>
      {!online ? (
        <p className="rounded-lg border border-line px-4 py-3 text-center text-[0.9375rem] text-ink-muted">
          Necesitas internet para entrar con Google.
        </p>
      ) : status === 'error' ? (
        <p className="rounded-lg border border-line px-4 py-3 text-center text-[0.9375rem] text-ink-muted">
          No se pudo cargar el botón de Google. Revisa la conexión o entra con tu correo y contraseña.
        </p>
      ) : null}
      {/* El contenedor existe siempre (con conexión) para que Google dibuje ahí su botón. */}
      <div
        className={`flex min-h-[44px] justify-center ${disabled ? 'pointer-events-none opacity-60' : ''} ${!online || status === 'error' ? 'hidden' : ''}`}
        aria-busy={status === 'loading' || disabled || undefined}
      >
        <div ref={containerRef} className="w-full max-w-[400px] overflow-hidden" />
      </div>
    </div>
  );
}

GoogleSignInButton.propTypes = {
  onCredential: PropTypes.func.isRequired,
  disabled: PropTypes.bool,
};
