import { testCliente as test } from '../BaseTest';
import { Navigators } from '../../Helpers/Navigators';
import { Urls } from '../../enum/Urls';

test('[TC-CAR-001] Agrega y quita un producto y deshabilita el pago con el carrito vacío', async ({
  page, agregarProductoAlCarrito, cartDrawerPage, adjuntarCaptura,
}) => {
  await test.step('Dado que el visitante agrega el producto desde su ficha y lo ve en el carrito', async () => {
    await Navigators.irA(page, Urls.BASE);
    await agregarProductoAlCarrito();
    await adjuntarCaptura('Carrito con producto');
  });
  await test.step('Cuando quita el producto, entonces el carrito queda vacío y no permite pagar', async () => {
    await cartDrawerPage.quitarProducto();
    await cartDrawerPage.verificarCarritoVacio();
    await adjuntarCaptura('Carrito vacío');
  });
});
