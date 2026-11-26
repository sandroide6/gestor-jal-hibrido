// Botón "Continuar con Google": aparece solo si el servidor lo tiene activado, carga el
// script oficial, entrega el comprobante y se adapta a la falta de conexión.
import { render, screen, waitFor, act } from '@testing-library/react';
import GoogleSignInButton, { GSI_SRC, _resetGoogleScriptForTests } from '../components/GoogleSignInButton';

vi.mock('../services/api', () => ({ api: { get: vi.fn() } }));
import { api } from '../services/api';

function setOnline(value) {
  Object.defineProperty(navigator, 'onLine', { writable: true, configurable: true, value });
}

let gsi;
function installFakeGoogle() {
  gsi = { initialize: vi.fn(), renderButton: vi.fn(), disableAutoSelect: vi.fn() };
  window.google = { accounts: { id: gsi } };
}

beforeEach(() => {
  vi.clearAllMocks();
  setOnline(true);
  _resetGoogleScriptForTests();
  delete window.google;
  document.head.querySelectorAll(`script[src="${GSI_SRC}"]`).forEach((s) => s.remove());
});

describe('GoogleSignInButton', () => {
  it('no muestra nada si el ingreso con Google no está activado', async () => {
    api.get.mockResolvedValue({ enabled: false, clientId: null });
    const { container } = render(<GoogleSignInButton onCredential={vi.fn()} />);
    await waitFor(() => expect(api.get).toHaveBeenCalledWith('/auth/google/config'));
    expect(container).toBeEmptyDOMElement();
    expect(document.querySelector(`script[src="${GSI_SRC}"]`)).toBeNull();
  });

  it('no muestra nada si el servidor no responde (la clave sigue disponible)', async () => {
    api.get.mockRejectedValue(new Error('red'));
    const { container } = render(<GoogleSignInButton onCredential={vi.fn()} />);
    await waitFor(() => expect(api.get).toHaveBeenCalled());
    expect(container).toBeEmptyDOMElement();
  });

  it('activado: inicializa Google con el client id, dibuja el botón y entrega el comprobante', async () => {
    installFakeGoogle();
    api.get.mockResolvedValue({ enabled: true, clientId: 'abc.apps.googleusercontent.com' });
    const onCredential = vi.fn();
    render(<GoogleSignInButton onCredential={onCredential} />);

    await waitFor(() => expect(gsi.renderButton).toHaveBeenCalled());
    const init = gsi.initialize.mock.calls[0][0];
    expect(init).toMatchObject({ client_id: 'abc.apps.googleusercontent.com', auto_select: false, ux_mode: 'popup' });
    expect(gsi.renderButton.mock.calls[0][1]).toMatchObject({ text: 'continue_with', locale: 'es' });

    act(() => init.callback({ credential: 'aaa.bbb.ccc' }));
    expect(onCredential).toHaveBeenCalledWith('aaa.bbb.ccc');
  });

  it('carga el script oficial de Google cuando aún no está', async () => {
    api.get.mockResolvedValue({ enabled: true, clientId: 'abc' });
    render(<GoogleSignInButton onCredential={vi.fn()} />);
    await waitFor(() => expect(document.querySelector(`script[src="${GSI_SRC}"]`)).not.toBeNull());
  });

  it('si el script de Google no carga, avisa y sugiere la clave', async () => {
    api.get.mockResolvedValue({ enabled: true, clientId: 'abc' });
    render(<GoogleSignInButton onCredential={vi.fn()} />);
    const script = await waitFor(() => {
      const s = document.querySelector(`script[src="${GSI_SRC}"]`);
      expect(s).not.toBeNull();
      return s;
    });
    act(() => script.onerror());
    expect(await screen.findByText(/no se pudo cargar el botón de google/i)).toBeInTheDocument();
  });

  it('sin conexión avisa que hace falta internet y no carga el script', async () => {
    setOnline(false);
    api.get.mockResolvedValue({ enabled: true, clientId: 'abc' });
    render(<GoogleSignInButton onCredential={vi.fn()} />);
    expect(await screen.findByText(/necesitas internet para entrar con google/i)).toBeInTheDocument();
    expect(document.querySelector(`script[src="${GSI_SRC}"]`)).toBeNull();
  });
});
