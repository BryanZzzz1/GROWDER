import { ROL_ADMINISTRADOR, ROL_EDITOR } from "./useControlAcceso";

// Listas fijas: se declaran fuera de los componentes para no repetir la validacion en cada render
export const ROLES_BACKOFFICE: readonly number[] = [ROL_ADMINISTRADOR, ROL_EDITOR];
export const ROLES_CONFIGURACION_BOT: readonly number[] = [ROL_ADMINISTRADOR];
