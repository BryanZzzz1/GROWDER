import { expect, Locator, Page } from '@playwright/test';
import { ControlledAction } from '../utils/ControlledAction';

export class MisComprasPage {
  readonly page: Page;
  readonly tituloMisCompras: Locator;
  readonly campoBusqueda: Locator;
  readonly botonVerDetalle: Locator;
  readonly etapaPedidoRecibido: Locator;
  readonly estadoDespacho: Locator;
  readonly productoComprado: Locator;
  readonly pedido: Locator;
  readonly botonVolverListado: Locator;
  readonly mensajeSinCompras: Locator;
  readonly enlaceExplorarCatalogo: Locator;

  constructor(page: Page, producto: string) {
    this.page = page;
    this.tituloMisCompras = page.getByRole('heading', { name: 'Mis Compras', exact: true });
    this.campoBusqueda = page.getByPlaceholder('Buscar por producto o código...');
    this.botonVerDetalle = page.getByRole('button', { name: 'Ver compra y seguimiento', exact: true });
    this.etapaPedidoRecibido = page.getByRole('heading', { name: '1. Pedido recibido', exact: true });
    this.estadoDespacho = page.getByRole('heading', { name: 'Pedido recibido', exact: true });
    this.productoComprado = page.getByRole('main').getByText(producto, { exact: true });
    this.pedido = page.getByText(/^Pedido /);
    this.botonVolverListado = page.getByRole('button', { name: 'Volver a Mis compras', exact: true });
    this.mensajeSinCompras = page.getByRole('heading', { name: 'Aún no tienes compras registradas', exact: true });
    this.enlaceExplorarCatalogo = page.getByRole('link', { name: 'Explorar catálogo de mates', exact: true });
  }

  async verificarConsultaVacia(abrirHistorial: () => ReturnType<typeof ControlledAction.click>) {
    const [respuesta] = await Promise.all([
      this.page.waitForResponse((response) =>
        response.request().method() === 'GET' &&
        new URL(response.url()).pathname === '/rest/v1/pedidos'),
      abrirHistorial(),
    ]);
    expect(respuesta.ok(), 'La consulta del historial debe responder correctamente').toBe(true);
    expect(await respuesta.json()).toEqual([]);
    await expect(this.mensajeSinCompras).toBeVisible();
  }

  async abrirDetalleCompra(codigo: string) {
    await ControlledAction.escribir(this.campoBusqueda, codigo);
    await expect(this.botonVerDetalle).toHaveCount(1);
    await ControlledAction.click(this.botonVerDetalle);
  }

  async verificarSeguimiento(codigo: string) {
    await expect(this.pedido.filter({ hasText: codigo })).toHaveText(`Pedido ${codigo}`);
    await expect(this.estadoDespacho).toBeVisible();
    await expect(this.etapaPedidoRecibido).toBeVisible();
    await expect(this.productoComprado).toBeVisible();
  }

  async volverAlListado() {
    await ControlledAction.click(this.botonVolverListado);
    await expect(this.tituloMisCompras).toBeVisible();
  }

  async volverAlCatalogo() {
    await ControlledAction.click(this.enlaceExplorarCatalogo);
  }
}
