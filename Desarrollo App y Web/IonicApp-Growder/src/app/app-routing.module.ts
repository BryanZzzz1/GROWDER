import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DelayedPreloadingStrategy } from './services/delayed-preloading.strategy';

const routes: Routes = [
  {
    path: 'tienda',
    loadChildren: () => import('./pages/tienda/tienda.module').then(m => m.TiendaPageModule)
  },
  {
    path: 'home',
    loadChildren: () => import('./home/home.module').then(m => m.HomePageModule)
  },
  {
    path: '',
    redirectTo: 'iniciotienda',
    pathMatch: 'full'
  },
  {
    path: 'iniciotienda',
    loadChildren: () => import('./pages/iniciotienda/iniciotienda.module').then(m => m.IniciotiendaPageModule)
  },
  {
    path: 'dtproducto/:idproducto',  // Modificado para incluir el parámetro idproducto
    loadChildren: () => import('./pages/dtproducto/dtproducto.module').then(m => m.DtproductoPageModule)
  },
  {
    path: 'ayuda',
    loadChildren: () => import('./pages/ayuda/ayuda.module').then(m => m.AyudaPageModule)
  },
  {
    path: 'terminos',
    loadChildren: () => import('./pages/terminos/terminos.module').then(m => m.TerminosPageModule)
  },
  {
    path: 'chatbot',
    loadChildren: () => import('./pages/chatbot/chatbot.module').then(m => m.ChatbotPageModule)
  },
  {
    path: 'favoritos',
    loadChildren: () => import('./pages/favoritos/favoritos.module').then(m => m.FavoritosPageModule)
  },
  {
    path: 'notificaciones',
    loadChildren: () => import('./pages/notificaciones/notificaciones.module').then(m => m.NotificacionesPageModule)
  },
  {
    path: 'carro',
    loadChildren: () => import('./pages/carro/carro.module').then(m => m.CarroPageModule)
  },
  {
    path: 'change-password',
    loadChildren: () => import('./change-password/change-password.module').then(m => m.ChangePasswordPageModule)
  },
  {
    path: 'login',
    loadChildren: () => import('./login/login.module').then(m => m.LoginPageModule)
  },
  {
    path: 'register',
    loadChildren: () => import('./register/register.module').then(m => m.RegisterPageModule)
  },
  {
    path: 'user-profile',
    loadChildren: () => import('./user-profile/user-profile.module').then(m => m.UserProfilePageModule)
  },
  {
    path: 'edit-user/:username',
    loadChildren: () => import('./pages/edit-user/edit-user.module').then(m => m.EditUserPageModule)
  },
  {
    path: 'historial-compras',
    loadChildren: () => import('./pages/historial-compras/historial-compras.module').then(m => m.HistorialComprasPageModule)
  },
  {
    path: 'resumen-ventas',
    loadChildren: () => import('./pages/resumen-ventas/resumen-ventas.module').then(m => m.ResumenVentasPageModule)
  },
  {
    path: 'checkout',
    loadChildren: () => import('./checkout/checkout.module').then(m => m.CheckoutPageModule)
  },
  {
    path: 'pago-exito',
    loadChildren: () => import('./pago-exito/pago-exito.module').then(m => m.PagoExitoPageModule)
  },
  {
    path: 'buscar',
    loadChildren: () => import('./pages/buscar/buscar.module').then(m => m.BuscarPageModule)
  },
  {
    path: 'detalle-pedido/:id',
    loadChildren: () => import('./pages/detalle-pedido/detalle-pedido.module').then(m => m.DetallePedidoPageModule)
  },
  { path: 'recuperar-password', loadChildren: () => import('./pages/recuperar-password/recuperar-password.module').then( m => m.RecuperarPasswordPageModule) }, { path: '**', loadChildren: () => import('./pages/notfound/notfound.module').then(m => m.NotfoundPageModule) }


];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: DelayedPreloadingStrategy })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule { }
