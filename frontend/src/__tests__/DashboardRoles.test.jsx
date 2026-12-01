// El Resumen lo ven administrador y edil; los accesos y botones que la API solo permite
// al administrador no se le muestran al edil (antes recibía «Acceso restringido»).
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import DashboardPage from '../pages/DashboardPage';

let rol = 'administrador';
vi.mock('../stores/authStore', () => ({ useAuthStore: () => ({ token: null, user: { id: 1, role: rol } }) }));
vi.mock('../hooks/useAdminStats', () => ({ useAdminStats: () => ({ data: null, loading: false, error: null }) }));
vi.mock('../components/ui/AppLayout', () => ({ default: ({ children }) => <div>{children}</div> }));

function pintar() {
  render(<MemoryRouter><DashboardPage /></MemoryRouter>);
}

describe('DashboardPage según el rol', () => {
  it('el administrador ve usuarios, tipos, copias y traslado', () => {
    rol = 'administrador';
    pintar();
    expect(screen.getByRole('link', { name: /Usuarios/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Tipos de documento/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Descargar copia de seguridad/ })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /Trasladar la JAL/ }).length).toBeGreaterThan(0);
  });

  it('el edil solo ve los accesos que puede usar', () => {
    rol = 'edil';
    pintar();
    expect(screen.queryByRole('link', { name: /Usuarios/ })).toBeNull();
    expect(screen.queryByRole('link', { name: /Tipos de documento/ })).toBeNull();
    expect(screen.queryByRole('button', { name: /Descargar copia de seguridad/ })).toBeNull();
    expect(screen.queryByRole('link', { name: /Trasladar la JAL/ })).toBeNull();
    expect(screen.getByRole('link', { name: /Reportes/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Auditoría/ })).toBeInTheDocument();
  });
});
