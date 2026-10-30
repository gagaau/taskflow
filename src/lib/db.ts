import "server-only";
import mysql, { type Pool } from "mysql2/promise";

let pool: Pool | null = null;

export function getPool() {
  if (pool !== null) {
    return pool;
  }

  const host = process.env.DB_HOST;
  const user = process.env.DB_USER;
  const database = process.env.DB_NAME;
  const port = Number(process.env.DB_PORT || 3306);
  const certificadoBase64 = process.env.DB_SSL_CA_BASE64;
  const usarSSL = process.env.DB_SSL_REQUIRED === "true" || Boolean(certificadoBase64);

  if (!host || !user || !database) {
    throw new Error("Configure DB_HOST, DB_USER e DB_NAME no arquivo .env.local.");
  }

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("DB_PORT deve ser uma porta válida.");
  }

  // TiDB Cloud Starter exige TLS, mas confia nos certificados padrão do Node.js.
  // Para outros provedores, um certificado CA específico continua sendo opcional.
  const ssl = usarSSL
    ? {
        minVersion: "TLSv1.2" as const,
        rejectUnauthorized: true,
        ...(certificadoBase64
          ? { ca: Buffer.from(certificadoBase64, "base64").toString("utf8") }
          : {}),
      }
    : undefined;

  pool = mysql.createPool({
    host,
    port,
    user,
    password: process.env.DB_PASSWORD || "",
    database,
    waitForConnections: true,
    connectionLimit: 3,
    connectTimeout: 10000,
    dateStrings: true,
    ssl,
  });

  return pool;
}
