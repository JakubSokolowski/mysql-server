import * as dns from "node:dns/promises";
import * as fs from "node:fs";
import mysql from "mysql2/promise";
import * as sdk from "./savescum.ts";

const MYSQL_SRV_NAME = process.env.MYSQL_SRV_NAME ?? "_mysql._tcp.mysql.default";
const PRIMARY_HOST = process.env.MYSQL_PRIMARY_HOST ?? "mysql1";
const REPLICA_HOST = process.env.MYSQL_REPLICA_HOST ?? "mysql2";
const MYSQL_USER = process.env.MYSQL_USER ?? "root";
const MYSQL_PASSWORD = process.env.MYSQL_PASSWORD ?? "secret";
const MYSQL_DATABASE = process.env.MYSQL_DATABASE ?? "ledger";

const NUM_ACCOUNTS = 8;
const INITIAL_BALANCE = 1000;
const TOTAL_BALANCE = NUM_ACCOUNTS * INITIAL_BALANCE;
const WORKER_COUNT = 2;

interface TxRecord {
  txKey: string;
  fromId: number;
  toId: number;
  amount: number;
}

let txSeq = 1;
const committedTx = new Map<string, TxRecord>();
const attemptedTx = new Set<string>();
const rolledBackTx = new Set<string>();

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isTransientMysqlError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  const code = (err as { code?: string; errno?: number } | null)?.code ?? "";
  return (
    /ECONNREFUSED|ECONNRESET|ETIMEDOUT|EPIPE|EHOSTUNREACH|ENETUNREACH|PROTOCOL_CONNECTION_LOST|PROTOCOL_ENQUEUE_AFTER_FATAL_ERROR|ER_LOCK_DEADLOCK|ER_LOCK_WAIT_TIMEOUT|ER_SERVER_SHUTDOWN|ER_QUERY_INTERRUPTED|CR_SERVER_GONE_ERROR|CR_SERVER_LOST/i.test(
      code
    ) ||
    /Connection lost|closed state|timeout|deadlock|shutdown|aborted|ECONN|ETIMEDOUT|socket|handshake/i.test(
      msg
    )
  );
}

async function openConn(host: string, timeoutMs = 2000): Promise<mysql.Connection> {
  return mysql.createConnection({
    host,
    port: 3306,
    user: MYSQL_USER,
    password: MYSQL_PASSWORD,
    database: MYSQL_DATABASE,
    connectTimeout: timeoutMs,
    enableKeepAlive: false,
  });
}

async function withConn<T>(
  host: string,
  fn: (conn: mysql.Connection) => Promise<T>,
  timeoutMs = 2500
): Promise<{ ok: true; value: T } | { ok: false; transient: boolean; error: string }> {
  let conn: mysql.Connection | null = null;
  let timer: ReturnType<typeof setTimeout> | null = null;
  try {
    const work = (async () => {
      conn = await openConn(host, timeoutMs);
      return await fn(conn);
    })();
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        if (conn) {
          try {
            conn.destroy();
          } catch {
            // ignore
          }
        }
        reject(new Error(`mysql operation timeout on ${host}`));
      }, timeoutMs);
    });
    const value = await Promise.race([work, timeout]);
    return { ok: true, value };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return { ok: false, transient: isTransientMysqlError(err), error: msg };
  } finally {
    if (timer) clearTimeout(timer);
    if (conn) {
      try {
        await conn.end();
      } catch {
        try {
          conn.destroy();
        } catch {
          // ignore
        }
      }
    }
  }
}

async function discoverViaDnsSrv(): Promise<void> {
  const srvs = await dns.resolveSrv(MYSQL_SRV_NAME);
  const targets = srvs.map((r) => `${r.name.replace(/\.$/, "")}:${r.port}`).sort();
  sdk.always("mysql_dns_srv_discovered_both_nodes", targets.length === 2, {
    query: MYSQL_SRV_NAME,
    targets,
  });
  sdk.reachable("mysql_dns_srv_ok");
}

function verifyCgroupsAndSysfs(): void {
  let memMax = "";
  let cpuMax = "";
  let cpuOnline = "";
  try {
    memMax = fs.readFileSync("/sys/fs/cgroup/memory.max", "utf8").trim();
  } catch {
    // ignore
  }
  try {
    cpuMax = fs.readFileSync("/sys/fs/cgroup/cpu.max", "utf8").trim();
  } catch {
    // ignore
  }
  try {
    cpuOnline = fs.readFileSync("/sys/devices/system/cpu/online", "utf8").trim();
  } catch {
    // ignore
  }
  sdk.always("mysql_cgroup_v2_memory_limit_visible", /^\d+$/.test(memMax) && Number(memMax) > 0, {
    memMax,
  });
  sdk.always("mysql_cgroup_v2_cpu_limit_visible", /^\d+\s+\d+$/.test(cpuMax), { cpuMax });
  sdk.always("mysql_sysfs_cpu_visible", cpuOnline.length > 0, { cpuOnline });
}

async function waitForNode(host: string): Promise<void> {
  for (let i = 0; i < 180; i++) {
    const r = await withConn(host, async (conn) => {
      const [rows] = await conn.query("SELECT 1 AS ok");
      return rows;
    }, 1500);
    if (r.ok) return;
    await sleep(250);
  }
  throw new Error(`MySQL node ${host} did not become ready`);
}

async function verifyMysqlEngineVariables(host: string, label: string): Promise<void> {
  const r = await withConn(host, async (conn) => {
    const [rows] = await conn.query<mysql.RowDataPacket[]>(
      "SHOW VARIABLES WHERE Variable_name IN ('innodb_flush_method', 'innodb_use_native_aio', 'open_files_limit', 'innodb_flush_log_at_trx_commit', 'sync_binlog', 'gtid_mode')"
    );
    const map: Record<string, string> = {};
    for (const row of rows) {
      map[String(row.Variable_name)] = String(row.Value);
    }
    return map;
  });
  if (!r.ok) {
    throw new Error(`failed reading MySQL variables on ${host}: ${r.error}`);
  }
  const vars = r.value;
  sdk.always(`mysql_${label}_o_direct_enabled`, vars.innodb_flush_method === "O_DIRECT", vars);
  sdk.always(`mysql_${label}_native_aio_enabled`, vars.innodb_use_native_aio === "ON", vars);
  sdk.always(
    `mysql_${label}_rlimit_nofile_applied`,
    Number(vars.open_files_limit) >= 16384,
    vars
  );
  sdk.always(`mysql_${label}_gtid_enabled`, vars.gtid_mode === "ON", vars);
}

async function setupSchemaAndReplication(): Promise<void> {
  const initPrimary = await withConn(PRIMARY_HOST, async (conn) => {
    await conn.query(`
      CREATE TABLE IF NOT EXISTS accounts (
        id INT PRIMARY KEY,
        balance INT NOT NULL
      ) ENGINE=InnoDB
    `);
    await conn.query(`
      CREATE TABLE IF NOT EXISTS ledger (
        tx_key VARCHAR(64) PRIMARY KEY,
        from_id INT NOT NULL,
        to_id INT NOT NULL,
        amount INT NOT NULL,
        created_seq BIGINT NOT NULL
      ) ENGINE=InnoDB
    `);
    for (let i = 0; i < NUM_ACCOUNTS; i++) {
      await conn.query(
        "INSERT IGNORE INTO accounts (id, balance) VALUES (?, ?)",
        [i, INITIAL_BALANCE]
      );
    }
  }, 5000);
  if (!initPrimary.ok) {
    throw new Error(`failed initializing primary schema: ${initPrimary.error}`);
  }

  const startRepl = await withConn(REPLICA_HOST, async (conn) => {
    await conn.query("STOP REPLICA");
    await conn.query("RESET REPLICA ALL");
    await conn.query(`
      CHANGE REPLICATION SOURCE TO
        SOURCE_HOST = '${PRIMARY_HOST}',
        SOURCE_PORT = 3306,
        SOURCE_USER = '${MYSQL_USER}',
        SOURCE_PASSWORD = '${MYSQL_PASSWORD}',
        SOURCE_AUTO_POSITION = 1,
        GET_SOURCE_PUBLIC_KEY = 1,
        SOURCE_CONNECT_RETRY = 1,
        SOURCE_RETRY_COUNT = 86400
    `);
    await conn.query("START REPLICA");
  }, 5000);
  if (!startRepl.ok) {
    throw new Error(`failed starting GTID replication: ${startRepl.error}`);
  }

  // Wait for replica to apply the initial accounts table.
  for (let i = 0; i < 120; i++) {
    const check = await withConn(REPLICA_HOST, async (conn) => {
      const [rows] = await conn.query<mysql.RowDataPacket[]>(
        "SELECT COUNT(*) AS cnt, COALESCE(SUM(balance), 0) AS total FROM accounts"
      );
      return { cnt: Number(rows[0]?.cnt ?? 0), total: Number(rows[0]?.total ?? 0) };
    }, 1500);
    if (check.ok && check.value.cnt === NUM_ACCOUNTS && check.value.total === TOTAL_BALANCE) {
      sdk.reachable("mysql_gtid_replication_synced");
      return;
    }
    await sleep(150);
  }
  throw new Error("MySQL replica did not sync initial accounts table");
}

async function opTransfer(): Promise<void> {
  const fromId = sdk.randomInt(NUM_ACCOUNTS);
  let toId = sdk.randomInt(NUM_ACCOUNTS - 1);
  if (toId >= fromId) toId += 1;
  const amount = sdk.drawInt(1, 50);
  const seq = txSeq++;
  const txKey = `tx-${seq}-${fromId}-${toId}`;
  const [lo, hi] = fromId < toId ? [fromId, toId] : [toId, fromId];

  sdk.op("mysql_transfer", { txKey, fromId, toId, amount });
  attemptedTx.add(txKey);

  const res = await withConn(PRIMARY_HOST, async (conn) => {
    await conn.query("SET SESSION innodb_lock_wait_timeout = 2");
    await conn.beginTransaction();
    try {
      const [rows] = await conn.query<mysql.RowDataPacket[]>(
        "SELECT id, balance FROM accounts WHERE id IN (?, ?) ORDER BY id FOR UPDATE",
        [lo, hi]
      );
      const fromRow = rows.find((r) => Number(r.id) === fromId);
      const fromBal = Number(fromRow?.balance ?? 0);
      if (fromBal < amount) {
        await conn.rollback();
        return { committed: false, insufficient: true };
      }
      await conn.query("UPDATE accounts SET balance = balance - ? WHERE id = ?", [amount, fromId]);
      await conn.query("UPDATE accounts SET balance = balance + ? WHERE id = ?", [amount, toId]);
      await conn.query(
        "INSERT INTO ledger (tx_key, from_id, to_id, amount, created_seq) VALUES (?, ?, ?, ?, ?)",
        [txKey, fromId, toId, amount, seq]
      );
      await conn.commit();
      return { committed: true, insufficient: false };
    } catch (err) {
      try {
        await conn.rollback();
      } catch {
        // ignore
      }
      throw err;
    }
  });

  if (!res.ok) {
    sdk.sometimes("mysql_transfer_transient_err", res.transient);
    return;
  }
  if (res.value.committed) {
    committedTx.set(txKey, { txKey, fromId, toId, amount });
    sdk.sometimes("mysql_transfer_committed", true);
    sdk.explore("mysql_committed_tx_bucket", String(Math.min(Math.floor(committedTx.size / 5), 20)));
  } else {
    sdk.sometimes("mysql_transfer_insufficient", true);
  }
}

async function opRollbackTx(): Promise<void> {
  const fromId = sdk.randomInt(NUM_ACCOUNTS);
  let toId = sdk.randomInt(NUM_ACCOUNTS - 1);
  if (toId >= fromId) toId += 1;
  const seq = txSeq++;
  const txKey = `rb-${seq}-${fromId}-${toId}`;
  const [lo, hi] = fromId < toId ? [fromId, toId] : [toId, fromId];

  sdk.op("mysql_rollback_tx", { txKey });
  rolledBackTx.add(txKey);

  const res = await withConn(PRIMARY_HOST, async (conn) => {
    await conn.query("SET SESSION innodb_lock_wait_timeout = 2");
    await conn.beginTransaction();
    try {
      await conn.query(
        "SELECT id, balance FROM accounts WHERE id IN (?, ?) ORDER BY id FOR UPDATE",
        [lo, hi]
      );
      await conn.query("UPDATE accounts SET balance = balance - 10 WHERE id = ?", [fromId]);
      await conn.query("SAVEPOINT sp1");
      await conn.query("UPDATE accounts SET balance = balance + 10 WHERE id = ?", [toId]);
      await conn.query(
        "INSERT INTO ledger (tx_key, from_id, to_id, amount, created_seq) VALUES (?, ?, ?, ?, ?)",
        [txKey, fromId, toId, 10, seq]
      );
      await conn.query("ROLLBACK TO SAVEPOINT sp1");
      await conn.rollback();
      return true;
    } catch (err) {
      try {
        await conn.rollback();
      } catch {
        // ignore
      }
      throw err;
    }
  });

  if (res.ok) {
    sdk.sometimes("mysql_rollback_completed", true);
  }
}

function checkSnapshotState(
  nodeLabel: "primary" | "replica",
  requiredCommitted: readonly string[],
  accounts: Array<{ id: number; balance: number }>,
  ledgerRows: Array<{ tx_key: string; from_id: number; to_id: number; amount: number }>
): void {
  let sum = 0;
  let minBal = Number.POSITIVE_INFINITY;
  const actualByAcct = new Map<number, number>();
  for (const a of accounts) {
    actualByAcct.set(a.id, a.balance);
    sum += a.balance;
    if (a.balance < minBal) minBal = a.balance;
  }

  sdk.always(`mysql_${nodeLabel}_all_accounts_present`, accounts.length === NUM_ACCOUNTS, {
    count: accounts.length,
    expected: NUM_ACCOUNTS,
  });
  sdk.always(`mysql_${nodeLabel}_balance_conserved`, sum === TOTAL_BALANCE, {
    sum,
    expected: TOTAL_BALANCE,
  });
  sdk.always(`mysql_${nodeLabel}_no_negative_balance`, minBal >= 0, { minBal });

  // Reconstruct balances purely from ledger rows and compare against accounts table.
  const expectedByAcct = new Map<number, number>();
  for (let i = 0; i < NUM_ACCOUNTS; i++) expectedByAcct.set(i, INITIAL_BALANCE);

  const presentKeys = new Set<string>();
  const leakedRollbacks: string[] = [];
  const phantomKeys: string[] = [];
  for (const row of ledgerRows) {
    presentKeys.add(row.tx_key);
    if (rolledBackTx.has(row.tx_key)) {
      leakedRollbacks.push(row.tx_key);
    } else if (!attemptedTx.has(row.tx_key)) {
      phantomKeys.push(row.tx_key);
    }
    expectedByAcct.set(row.from_id, (expectedByAcct.get(row.from_id) ?? 0) - row.amount);
    expectedByAcct.set(row.to_id, (expectedByAcct.get(row.to_id) ?? 0) + row.amount);
  }

  sdk.always(`mysql_${nodeLabel}_rollback_not_leaked`, leakedRollbacks.length === 0, {
    leakedRollbacks,
  });
  sdk.always(`mysql_${nodeLabel}_no_phantom_tx`, phantomKeys.length === 0, {
    phantomKeys,
  });

  let ledgerMatches = true;
  const mismatches: Record<string, { actual: number; fromLedger: number }> = {};
  for (let i = 0; i < NUM_ACCOUNTS; i++) {
    const actual = actualByAcct.get(i) ?? -1;
    const fromLedger = expectedByAcct.get(i) ?? -1;
    if (actual !== fromLedger) {
      ledgerMatches = false;
      mismatches[String(i)] = { actual, fromLedger };
    }
  }
  sdk.always(`mysql_${nodeLabel}_ledger_matches_accounts`, ledgerMatches, { mismatches });

  if (nodeLabel === "primary") {
    const missingCommitted: string[] = [];
    for (const key of requiredCommitted) {
      if (!presentKeys.has(key)) {
        missingCommitted.push(key);
      }
    }
    sdk.always("mysql_committed_tx_durable", missingCommitted.length === 0, {
      missingCount: missingCommitted.length,
      sample: missingCommitted.slice(0, 5),
      totalRequired: requiredCommitted.length,
      totalInLedger: presentKeys.size,
    });
  } else {
    if (presentKeys.size > 0) {
      sdk.sometimes("mysql_replica_replicated_tx", true);
    }
    if (requiredCommitted.length > 0 && presentKeys.size >= requiredCommitted.length) {
      sdk.sometimes("mysql_replica_caught_up", true);
    }
  }
}

async function opVerifyNode(host: string, nodeLabel: "primary" | "replica"): Promise<void> {
  // Capture committed keys BEFORE opening the consistent snapshot so concurrent
  // commits that land after snapshot start cannot false-positive durability checks.
  const requiredCommitted = [...committedTx.keys()];
  const res = await withConn(host, async (conn) => {
    await conn.query("START TRANSACTION WITH CONSISTENT SNAPSHOT");
    try {
      const [acctRows] = await conn.query<mysql.RowDataPacket[]>(
        "SELECT id, balance FROM accounts ORDER BY id"
      );
      const [ledgerRows] = await conn.query<mysql.RowDataPacket[]>(
        "SELECT tx_key, from_id, to_id, amount FROM ledger"
      );
      await conn.commit();
      return {
        accounts: acctRows.map((r) => ({ id: Number(r.id), balance: Number(r.balance) })),
        ledger: ledgerRows.map((r) => ({
          tx_key: String(r.tx_key),
          from_id: Number(r.from_id),
          to_id: Number(r.to_id),
          amount: Number(r.amount),
        })),
      };
    } catch (err) {
      try {
        await conn.rollback();
      } catch {
        // ignore
      }
      throw err;
    }
  }, 3000);

  if (!res.ok) {
    sdk.sometimes(`mysql_${nodeLabel}_verify_transient_err`, res.transient);
    return;
  }
  checkSnapshotState(nodeLabel, requiredCommitted, res.value.accounts, res.value.ledger);
  sdk.sometimes(`mysql_${nodeLabel}_verify_ok`, true);
}

async function opVerifyAll(): Promise<void> {
  await opVerifyNode(PRIMARY_HOST, "primary");
  await opVerifyNode(REPLICA_HOST, "replica");
}

const WORKLOAD_FEATURES = [
  "transfer",
  "rollback",
  "verify_primary",
  "verify_replica",
] as const;
type WorkloadFeature = (typeof WORKLOAD_FEATURES)[number];

async function workerLoop(enabled: Record<WorkloadFeature, boolean>): Promise<void> {
  while (true) {
    const weighted: Array<readonly [number, () => Promise<void>]> = [];
    if (enabled.transfer) weighted.push([45, opTransfer]);
    if (enabled.rollback) weighted.push([15, opRollbackTx]);
    if (enabled.verify_primary) weighted.push([22, () => opVerifyNode(PRIMARY_HOST, "primary")]);
    if (enabled.verify_replica) weighted.push([18, () => opVerifyNode(REPLICA_HOST, "replica")]);
    if (weighted.length === 0) weighted.push([1, opVerifyAll]);

    const action = sdk.drawWeighted(weighted);
    await action();
    await sleep(sdk.randomInt(20) + 5);
  }
}

async function main(): Promise<void> {
  verifyCgroupsAndSysfs();
  await discoverViaDnsSrv();
  await waitForNode(PRIMARY_HOST);
  await waitForNode(REPLICA_HOST);
  await verifyMysqlEngineVariables(PRIMARY_HOST, "primary");
  await verifyMysqlEngineVariables(REPLICA_HOST, "replica");
  await setupSchemaAndReplication();
  await opVerifyAll();
  sdk.reachable("mysql_setup_done");
  sdk.setupComplete();

  const prepared = await sdk.prepareWorkload();
  if (prepared.engine === "legacy") {
    sdk.explore("workload_engine", "legacy");
    const allOn = Object.fromEntries(
      WORKLOAD_FEATURES.map((f) => [f, true])
    ) as Record<WorkloadFeature, boolean>;
    await Promise.all(Array.from({ length: WORKER_COUNT }, () => workerLoop(allOn)));
  } else if (prepared.engine === "swarm") {
    sdk.explore("workload_engine", "swarm");
    const features = sdk.swarmFeatures(WORKLOAD_FEATURES, {
      minActive: 2,
      allOnProbability: 0.25,
      probabilities: { transfer: 0.9, verify_primary: 0.85, verify_replica: 0.85 },
    });
    await Promise.all(Array.from({ length: WORKER_COUNT }, () => workerLoop(features)));
  } else {
    await sdk.runWorkload({
      prepared,
      stepCount: 600,
      initialState: () => ({ step: 0 }),
      rules: {
        transfer: { weight: 4, apply: async (_ctx, s) => { await opTransfer(); s.step += 1; } },
        rollback: { weight: 1, apply: async (_ctx, s) => { await opRollbackTx(); s.step += 1; } },
        verify_primary: {
          weight: 2,
          apply: async (_ctx, s) => {
            await opVerifyNode(PRIMARY_HOST, "primary");
            s.step += 1;
          },
        },
        verify_replica: {
          weight: 2,
          apply: async (_ctx, s) => {
            await opVerifyNode(REPLICA_HOST, "replica");
            s.step += 1;
          },
        },
      },
      invariants: {
        verify: {
          pauseFaults: true,
          check: async () => {
            await opVerifyAll();
          },
        },
      },
    });
  }
}

main().catch((err) => {
  console.error("mysql driver fatal:", err);
  process.exit(1);
});
