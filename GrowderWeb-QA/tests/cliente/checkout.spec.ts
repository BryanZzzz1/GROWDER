import { testCliente as test } from '../BaseTest';
import { Navigators } from '../../Helpers/Navigators';
import { Urls } from '../../enum/Urls';
import { exigirDatoCliente } from '../../resource/DatosCliente';

test.describe('Cliente | Checkout', () => {
  test('[TC-CHK-001] Pide identificación al visitante antes de mostrar el despacho y el pago', async ({
    page, agregarProductoAlCarrito, cartDrawerPage, confirmacionPagoPage, adjuntarCaptura,
  }) => {
    await test.step('Dado que un visitante tiene un producto en el carrito', async () => {
      await Navigators.irA(page, Urls.BASE);
      await agregarProductoAlCarrito();
    });
    await test.step('Cuando va a pagar, entonces ve la identificación y no puede ver despacho ni pagar', async () => {
      await cartDrawerPage.irAPagar();
      await Navigators.validarUrlActual(page, Urls.CONFIRMACION_PAGO);
      await confirmacionPagoPage.verificarIdentificacionRequerida();
      await adjuntarCaptura('Identificación requerida');
    });
  });

  test('[TC-CHK-002] Revisa el pedido y alterna las pasarelas sin iniciar un pago', async ({
    page, homePage, iniciarSesionCliente, cartDrawerPage, confirmacionPagoPage, adjuntarCaptura,
  }) => {
    const producto = exigirDatoCliente('PRODUCT');

    await test.step('Dado que el cliente inicia sesión y abre su carrito preparado', async () => {
      await iniciarSesionCliente();
      await homePage.abrirCarrito();
      await cartDrawerPage.verificarCarritoConProducto(producto);
    });
    await test.step('Cuando revisa el pedido, entonces ve despacho, el producto y Webpay por defecto', async () => {
      await cartDrawerPage.irAPagar();
      await Navigators.validarUrlActual(page, Urls.CONFIRMACION_PAGO);
      await confirmacionPagoPage.verificarRevisionPedido(producto);
      await confirmacionPagoPage.verificarMetodoPago('Webpay Plus');
      await adjuntarCaptura('Revisión con Webpay');
    });
    await test.step('Cuando alterna las pasarelas, entonces el botón refleja cada opción elegida', async () => {
      await confirmacionPagoPage.seleccionarMetodoPago('Mercado Pago');
      await confirmacionPagoPage.verificarMetodoPago('Mercado Pago');
      await adjuntarCaptura('Mercado Pago seleccionado');
      await confirmacionPagoPage.seleccionarMetodoPago('Webpay Plus');
      await confirmacionPagoPage.verificarMetodoPago('Webpay Plus');
    });
  });
});
