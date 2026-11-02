/**
 * Minimal SQL helpers for the seed scripts.
 *
 * `pg` sends multi-statement strings through the simple query protocol, which
 * parses every statement before executing any of them. Statements that depend
 * on a previous one (`CREATE EXTENSION` then `gin_trgm_ops`, or a function
 * using a just-created dictionary) therefore fail. Splitting and running the
 * statements one by one keeps each file idempotent and order-safe.
 */
import fs from "fs";

const DOLLAR_TAG = /^\$[A-Za-z_]*\$/;

export function splitSqlStatements(sql) {
  const statements = [];
  let buffer = "";
  let index = 0;

  while (index < sql.length) {
    const char = sql[index];
    const next = sql[index + 1];

    if (char === "-" && next === "-") {
      const end = sql.indexOf("\n", index);
      index = end === -1 ? sql.length : end + 1;
      buffer += "\n";
      continue;
    }

    if (char === "/" && next === "*") {
      const end = sql.indexOf("*/", index + 2);
      index = end === -1 ? sql.length : end + 2;
      continue;
    }

    if (char === "'") {
      buffer += char;
      index += 1;
      while (index < sql.length) {
        if (sql[index] === "'" && sql[index + 1] === "'") {
          buffer += "''";
          index += 2;
          continue;
        }
        buffer += sql[index];
        index += 1;
        if (sql[index - 1] === "'") break;
      }
      continue;
    }

    if (char === "$") {
      const match = DOLLAR_TAG.exec(sql.slice(index));
      if (match) {
        const tag = match[0];
        const end = sql.indexOf(tag, index + tag.length);
        if (end !== -1) {
          buffer += sql.slice(index, end + tag.length);
          index = end + tag.length;
          continue;
        }
      }
    }

    if (char === ";") {
      if (buffer.trim()) statements.push(buffer.trim());
      buffer = "";
      index += 1;
      continue;
    }

    buffer += char;
    index += 1;
  }

  if (buffer.trim()) statements.push(buffer.trim());
  return statements;
}

export async function applySqlFile(client, file) {
  const statements = splitSqlStatements(fs.readFileSync(file, "utf8"));
  for (const statement of statements) {
    await client.query(statement);
  }
  return statements.length;
}
