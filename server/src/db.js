import neo4j from "neo4j-driver";
import { config } from "./config.js";

export const driver = neo4j.driver(
  config.uri,
  neo4j.auth.basic(config.username, config.password)
);

export async function verifyConnection() {
  const session = driver.session();
  try {
    await session.run("RETURN 1 AS ok");
    return true;
  } finally {
    await session.close();
  }
}

export async function runQuery(text, params = {}) {
  const session = driver.session();
  try {
    const result = await session.run(text, params);
    return result.records;
  } finally {
    await session.close();
  }
}

export async function closeDriver() {
  await driver.close();
}