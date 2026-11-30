import { expect, testCliente as test } from '../BaseTest';
import { Navigators } from '../../Helpers/Navigators';
import { Urls } from '../../enum/Urls';
import { exigirDatoCliente } from '../../resource/DatosCliente';

test.describe('Cliente | Catálogo y búsqueda', () => {
  test('[TC-CAT-001] Encuentra un producto del catálogo y abre su ficha', async ({
    page, homePage, buscarPage, productDetailPage, adjuntarCaptura,
  }) => {
    const producto = exigirDatoCliente('PRODUCT');

    await test.step('Dado que el visitante busca un producto desde la tienda', async () => {
      await Navigators.irA(page, Urls.BASE);
      await homePage.buscarProducto(producto);
      await expect(page).toHaveURL((url) => url.pathname === Urls.BUSCAR && url.searchParams.get('q') === producto);
    });
    await test.step('Cuando abre el resultado, entonces la ficha corresponde al producto buscado', async () => {
      await buscarPage.verificarProductoVisible();
      await adjuntarCaptura('Resultado de catálogo');
      await buscarPage.abrirProducto();
      await productDetailPage.verificarProducto(producto);
      await adjuntarCaptura('Ficha del producto');
    });
  });

  test('[TC-BUS-002] Una búsqueda sin coincidencias permite recuperar el catálogo', async ({
    page, homePage, buscarPage, adjuntarCaptura,
  }) => {
    await test.step('Dado que el visitante busca un término inexistente', async () => {
      await Navigators.irA(page, Urls.BASE);
      await homePage.buscarProducto('sin-coincidencia-qa-40ccfa');
      await buscarPage.verificarSinResultados();
      await adjuntarCaptura('Búsqueda sin resultados');
    });
    await test.step('Cuando restablece los filtros, entonces reaparece el producto de prueba', async () => {
      await buscarPage.restablecerFiltros();
      await buscarPage.verificarProductoVisible();
      await adjuntarCaptura('Resultado después de restablecer');
    });
  });
});
