import bcrypt from "bcrypt";

const SALT_ROUNDS = 10;

// Nunca salvamos senha pura: o hash é irreversível e apropriado para autenticação.
export function hashPassword(password: string) {
  return bcrypt.hash(password, SALT_ROUNDS);
}

// Compara a senha enviada no login com o hash armazenado no banco.
export async function comparePassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}
