import { testCliente as test } from '../BaseTest';
import { Navigators } from '../../Helpers/Navigators';
import { Urls } from '../../enum/Urls';
import { exigirDatoCliente } from '../../resource/DatosCliente';

test.describe('Cliente | Mis compras', () => {
  test('[TC-MC-001] Una cuenta sin compras ve el historial vacío y puede volver al catálogo', async ({
    page, homePage, misComprasPage, iniciarSesionCliente, adjuntarCaptura,
  }) => {
    await test.step('Dado que el cliente inicia sesión con una cuenta sin pedidos', async () => {
      await iniciarSesionCliente('sinCompras');
    });
    await test.step('Cuando abre Mis compras, entonces la consulta devuelve cero pedidos y la vista muestra ese estado', async () => {
      await misComprasPage.verificarConsultaVacia(() => homePage.irAMisCompras());
      await adjuntarCaptura('Historial sin pedidos');
    });
    await test.step('Cuando vuelve al catálogo, entonces sigue con sesión iniciada', async () => {
      await misComprasPage.volverAlCatalogo();
      await Navigators.validarUrlActual(page, Urls.BASE);
      await homePage.verificarSesionIniciada();
    });
  });

  test('[TC-MC-002] Abre una compra conocida y verifica su seguimiento', async ({
    homePage, misComprasPage, iniciarSesionCliente, adjuntarCaptura,
  }) => {
    const codigo = exigirDatoCliente('ORDER_CODE');
    exigirDatoCliente('PRODUCT');

    await test.step('Dado que el cliente inicia sesión y abre su historial de compras', async () => {
      await iniciarSesionCliente();
      await homePage.irAMisCompras();
    });
    await test.step('Cuando abre el pedido por su código, entonces ve el mismo código y su seguimiento', async () => {
      await misComprasPage.abrirDetalleCompra(codigo);
      await misComprasPage.verificarSeguimiento(codigo);
      await adjuntarCaptura('Detalle y seguimiento de la compra');
    });
    await test.step('Cuando vuelve desde el detalle, entonces ve el listado de Mis compras', async () => {
      await misComprasPage.volverAlListado();
    });
  });
});
