import "server-only";
import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { getPool } from "./db";

const scrypt = promisify(scryptCallback);
const cookieName = "taskflow_session";
const sessionSeconds = 7 * 24 * 60 * 60;

export type AuthUser = { id: number; name: string; email: string };

type UserRow = RowDataPacket & AuthUser & { password_hash: string };
type SessionRow = RowDataPacket & AuthUser;
type AttemptRow = RowDataPacket & { attempts: number; age_minutes: number };

async function gerarHash(senha: string) {
  const salt = randomBytes(16).toString("hex");
  const chave = (await scrypt(senha, salt, 64)) as Buffer;
  return `${salt}:${chave.toString("hex")}`;
}

async function verificarHash(senha: string, hash: string) {
  const [salt, esperado] = hash.split(":");
  if (!salt || !esperado || !/^[a-f0-9]{128}$/i.test(esperado)) return false;
  const obtido = (await scrypt(senha, salt, 64)) as Buffer;
  return timingSafeEqual(Buffer.from(esperado, "hex"), obtido);
}

function formatarEmail(valor: string) {
  return valor.trim().toLowerCase();
}

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

async function criarSessao(usuarioId: number) {
  const token = randomBytes(32).toString("hex");
  const pool = getPool();
  await pool.execute<ResultSetHeader>(
    "INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 7 DAY))",
    [hashToken(token), usuarioId]
  );

  (await cookies()).set(cookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: sessionSeconds,
    path: "/",
  });
}

export async function usuarioAtual(): Promise<AuthUser | null> {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;

  const [linhas] = await getPool().execute<SessionRow[]>(
    `SELECT u.id, u.name, u.email FROM sessions s
     INNER JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires_at > NOW() LIMIT 1`,
    [hashToken(token)]
  );

  return linhas[0] ?? null;
}

export async function exigirUsuario(): Promise<AuthUser> {
  const usuario = await usuarioAtual();
  if (!usuario) throw new Error("Sessão expirada. Entre novamente para continuar.");
  return usuario;
}

export async function cadastrar(nomeInformado: string, emailInformado: string, senha: string) {
  const nome = nomeInformado.trim();
  const email = formatarEmail(emailInformado);
  if (nome.length < 2 || nome.length > 80) throw new Error("O nome deve ter entre 2 e 80 caracteres.");
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Informe um e-mail válido.");
  }
  if (senha.length < 8 || senha.length > 128) {
    throw new Error("A senha deve ter entre 8 e 128 caracteres.");
  }

  const hash = await gerarHash(senha);
  try {
    const [resultado] = await getPool().execute<ResultSetHeader>(
      "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
      [nome, email, hash]
    );
    await criarSessao(resultado.insertId);
  }
  catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "ER_DUP_ENTRY") {
      throw new Error("Este e-mail já está cadastrado.");
    }
    throw error;
  }
}

async function verificarLimite(email: string) {
  const [linhas] = await getPool().execute<AttemptRow[]>(
    `SELECT attempts, TIMESTAMPDIFF(MINUTE, updated_at, NOW()) AS age_minutes
     FROM login_attempts WHERE email = ? LIMIT 1`, [email]
  );
  const linha = linhas[0];
  if (linha && linha.attempts >= 8 && linha.age_minutes < 15) {
    throw new Error("Muitas tentativas. Aguarde 15 minutos e tente novamente.");
  }
}

async function falhaLogin(email: string) {
  await getPool().execute(
    `INSERT INTO login_attempts (email, attempts, updated_at) VALUES (?, 1, NOW())
     ON DUPLICATE KEY UPDATE
       attempts = IF(updated_at < DATE_SUB(NOW(), INTERVAL 15 MINUTE), 1, attempts + 1),
       updated_at = NOW()`, [email]
  );
}

export async function entrar(emailInformado: string, senha: string) {
  const email = formatarEmail(emailInformado);
  if (!email || !senha || email.length > 254 || senha.length > 128) {
    throw new Error("Preencha o e-mail e a senha corretamente.");
  }
  await verificarLimite(email);

  const [linhas] = await getPool().execute<UserRow[]>(
    "SELECT id, name, email, password_hash FROM users WHERE email = ? LIMIT 1", [email]
  );
  const usuario = linhas[0];
  // Evita uma diferença grande de tempo entre e-mail existente e inexistente.
  const dummyHash = "4dc28e5d91cfac027e57a448cbdb0912:2c659ae90d587efae54a844da657c0d845cad0d50327e049cb4052cffd59f358defcf70fec608fd5d8ad38e2819dd528497ce1e49004597a8ad154f4bb863138";
  const senhaCorreta = await verificarHash(senha, usuario?.password_hash ?? dummyHash);

  if (!usuario || !senhaCorreta) {
    await falhaLogin(email);
    throw new Error("E-mail ou senha incorretos.");
  }

  await getPool().execute("DELETE FROM login_attempts WHERE email = ?", [email]);
  await criarSessao(usuario.id);
}

export async function sair() {
  const cookieStore = await cookies();
  const token = cookieStore.get(cookieName)?.value;
  if (token && /^[a-f0-9]{64}$/.test(token)) {
    await getPool().execute("DELETE FROM sessions WHERE token_hash = ?", [hashToken(token)]);
  }
  cookieStore.delete(cookieName);
}
