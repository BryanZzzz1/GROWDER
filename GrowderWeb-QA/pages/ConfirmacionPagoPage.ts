import { expect, Locator, Page } from '@playwright/test';
import { ControlledAction } from '../utils/ControlledAction';

type Pasarela = 'Webpay Plus' | 'Mercado Pago';

export class ConfirmacionPagoPage {
  readonly tituloIdentificacion: Locator;
  readonly botonIdentificarse: Locator;
  readonly tituloPedido: Locator;
  readonly tituloDespacho: Locator;
  readonly nombreDestinatario: Locator;
  readonly direccion: Locator;
  readonly productos: Locator;
  readonly opcionesPago: Record<Pasarela, Locator>;
  readonly botonPagar: Locator;

  constructor(page: Page) {
    this.tituloIdentificacion = page.getByRole('heading', { name: 'Identifícate para continuar', exact: true });
    this.botonIdentificarse = page.getByRole('button', { name: 'Ingresar y Continuar al Pago', exact: true });
    this.tituloPedido = page.getByRole('heading', { name: 'Revisión y Confirmación de Pedido', exact: true });
    this.tituloDespacho = page.getByRole('heading', { name: 'Ubicación a donde se enviará', exact: true });
    this.nombreDestinatario = page.getByLabel('Nombre y Apellido *', { exact: true });
    this.direccion = page.getByLabel('Calle y Número *', { exact: true });
    this.productos = page.getByRole('heading', { level: 3 });
    this.opcionesPago = {
      'Webpay Plus': page.getByText('Webpay Plus (Transbank)', { exact: true }),
      'Mercado Pago': page.getByText('Mercado Pago', { exact: true }),
    };
    this.botonPagar = page.getByRole('button', { name: /^Pagar con / });
  }

  async verificarIdentificacionRequerida() {
    await expect(this.tituloIdentificacion).toBeVisible();
    await expect(this.botonIdentificarse).toBeVisible();
    await expect(this.tituloDespacho).toHaveCount(0);
    await expect(this.nombreDestinatario).toHaveCount(0);
    await expect(this.direccion).toHaveCount(0);
    await expect(this.botonPagar).toHaveCount(0);
  }

  async verificarRevisionPedido(producto: string) {
    await expect(this.tituloPedido).toBeVisible();
    await expect(this.tituloDespacho).toBeVisible();
    await expect(this.nombreDestinatario).toBeEditable();
    await expect(this.direccion).toBeEditable();
    await expect(this.productos.filter({ hasText: producto })).toHaveText(producto);
  }

  async seleccionarMetodoPago(pasarela: Pasarela) {
    await ControlledAction.click(this.opcionesPago[pasarela]);
  }

  async verificarMetodoPago(pasarela: Pasarela) {
    await expect(this.botonPagar).toHaveAccessibleName(new RegExp(`^Pagar con ${pasarela}(?: →)?$`));
    await expect(this.botonPagar).toBeEnabled();
  }
}
