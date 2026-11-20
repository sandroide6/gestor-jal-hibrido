// Texto de la política que aceptan los usuarios internos: debe describir el sistema real
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import HabeasDataPage from '../pages/HabeasDataPage';

vi.mock('../stores/authStore', () => ({ useAuthStore: () => ({ token: null, user: { id: 1 }, setUser: vi.fn() }) }));
vi.mock('../services/api', () => ({ api: { post: vi.fn() } }));
vi.mock('../components/ui/AuthShell', () => ({ default: ({ children }) => <div>{children}</div> }));

function texto() {
  render(<MemoryRouter><HabeasDataPage /></MemoryRouter>);
  return screen.getByLabelText('Texto de la política de privacidad').textContent;
}

describe('HabeasDataPage', () => {
  it('no llama "firma digital" a la imagen escaneada de la firma', () => {
    const t = texto();
    expect(t).toMatch(/imagen escaneada de la firma \(no es una firma digital certificada\)/);
    expect(t).not.toMatch(/correo electrónico institucional y firma digital/);
  });

  it('cita el decreto compilatorio vigente y avisa del alojamiento en proveedores', () => {
    const t = texto();
    expect(t).toMatch(/Decreto 1074 de 2015/);
    expect(t).toMatch(/proveedores de servicios tecnológicos/);
  });

  it('incluye el compromiso de reserva sobre los datos de los ciudadanos', () => {
    expect(texto()).toMatch(/guardar reserva/);
  });
});
