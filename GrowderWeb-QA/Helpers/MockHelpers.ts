import { Page } from '@playwright/test';

export class MockHelpers {
  static async mockRespuesta(page: Page, ruta: string | ((url: URL) => boolean), status: number, body: unknown, metodo?: string) {
    await page.route(ruta, async (route) => {
      if (metodo && route.request().method() !== metodo) {
        await route.fallback();
        return;
      }
      await route.fulfill({ status, json: body });
    });
  }
}
