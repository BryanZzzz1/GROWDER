// Las credenciales no se versionan: se leen del entorno o de las variables protegidas de GitLab
function exigirVariable(nombre: string) {
  const valor = process.env[nombre];
  if (!valor?.trim()) {
    throw new Error(`Configura la variable de entorno ${nombre}.`);
  }
  return valor;
}

// Se leen al usarlas, para que las suites que no necesitan administrador no fallen
export const CredencialesUsuario = {
  get email() {
    return exigirVariable('GROWDER_QA_ADMIN_EMAIL');
  },
  get passwordValida() {
    return exigirVariable('GROWDER_QA_ADMIN_PASSWORD');
  }
};
