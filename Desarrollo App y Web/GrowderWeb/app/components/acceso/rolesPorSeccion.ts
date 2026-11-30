import { ROL_ADMINISTRADOR, ROL_EDITOR } from "./useControlAcceso";

// Listas fijas: se declaran fuera de los componentes para no repetir la validacion en cada render
// El Editor solo entra al panel principal, para gestionar productos e inventario
export const ROLES_PANEL_PRODUCTOS: readonly number[] = [ROL_ADMINISTRADOR, ROL_EDITOR];
export const ROLES_SOLO_ADMINISTRADOR: readonly number[] = [ROL_ADMINISTRADOR];
