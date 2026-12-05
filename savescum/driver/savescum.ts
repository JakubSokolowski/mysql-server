// Generated from sdk/ts/src/ by scripts/build.mjs — edit sdk/ts/src/ and run `npm run build`.
import * as fs from "node:fs";

export type AssertionDetail = string | Record<string, unknown>;

export interface AssertionOptions {
  signature?: string;
}

export type AssertionOptionInput = AssertionOptions | string;

export interface FetchResponseLike {
  readonly ok: boolean;
  readonly status: number;
  readonly body?: { cancel?: () => Promise<unknown> } | null;
}

export type FetchLike = (
  input: string,
  init: {
    method: string;
    headers: Record<string, string>;
    body: string;
    signal?: AbortSignal;
  }
) => Promise<FetchResponseLike>;

export interface SdkOptions {
  channelPath?: string | null;
  choicePath?: string | null;
  configPath?: string | null;
  bridgeUrl?: string | null;
  bridgeTimeoutMs?: number;
  urandomPath?: string | null;
  createChannel?: boolean;
  fetchImpl?: FetchLike;
}

export interface DrawFloatOptions {
  min?: number;
  max?: number;
  allowNan?: boolean;
  allowInfinity?: boolean;
  allowNegativeZero?: boolean;
}

export interface DrawStringOptions {
  minLength?: number;
  maxLength?: number;
  alphabet?: string;
  allowEdgeCases?: boolean;
}

export interface DrawAmountOptions {
  min?: number;
  max?: number;
  decimals?: number;
  allowStrings?: boolean;
  allowEdgeCases?: boolean;
}

export interface DrawArrayOptions {
  minLength?: number;
  maxLength?: number;
}

export interface DrawBoundaryIntOptions {
  outOfRangeValues?: readonly number[];
  outOfRangeProbability?: number;
}

export interface DrawKeyPathOptions {
  prefix?: string;
  segments?: readonly string[];
  minDepth?: number;
  maxDepth?: number;
  allowTrailingSlash?: boolean;
  allowTrailingNull?: boolean;
  allowMetacharacters?: boolean;
}

export interface EventuallyWithinOptions {
  pollIntervalMs?: number;
  detail?: AssertionDetail;
  signature?: string;
}

export interface ScopedErrorRule {
  when: boolean;
  patterns: readonly string[];
  codes?: readonly (number | string)[];
}

export interface ScopedErrorOptions {
  basePatterns?: readonly string[];
  baseCodes?: readonly (number | string)[];
  scoped?: readonly ScopedErrorRule[];
}

export interface SwarmFeaturesOptions {
  minActive?: number;
  defaultProbability?: number;
  allOnProbability?: number;
  probabilities?: Readonly<Record<string, number>>;
  telemetryId?: string;
}

export type WorkloadEngine = "legacy" | "swarm" | "libhegel";

export interface HegelTestCaseLike {
  draw<T>(generator: unknown): T;
  assume(condition: boolean): void;
}

export interface HegelGeneratorsLike {
  integers(options?: { minValue?: number; maxValue?: number }): unknown;
  booleans(): unknown;
  sampledFrom<T>(elements: readonly T[]): unknown;
  text?(options?: { minSize?: number; maxSize?: number }): unknown;
}

export interface HegelModuleLike {
  engineVersion?: () => string;
  Database: { disabled: unknown };
  Phase: { Generate: unknown };
  Verbosity: { Quiet: unknown };
  test(fn: (tc: HegelTestCaseLike) => void, settings?: Record<string, unknown>): void;
  testAsync(
    fn: (tc: HegelTestCaseLike) => Promise<void>,
    settings?: Record<string, unknown>
  ): Promise<void>;
  stateful: {
    run<S>(
      tc: HegelTestCaseLike,
      machine: Record<string, unknown>,
      state: S,
      options?: { stepCount?: number }
    ): void;
    runAsync<S>(
      tc: HegelTestCaseLike,
      machine: Record<string, unknown>,
      state: S,
      options?: { stepCount?: number }
    ): Promise<void>;
  };
}

export interface WorkloadRuleContext {
  readonly tc?: HegelTestCaseLike;
  assume(condition: boolean): void;
  op(name: string, detail?: AssertionDetail): void;
  drawBool(trueProbability?: number): boolean;
  drawInt(min: number, max: number): number;
  drawChoice<T>(items: readonly T[]): T;
  drawString(options?: DrawStringOptions): string;
  drawAmount(options?: DrawAmountOptions): number | string;
}

export interface WorkloadRule<S> {
  apply: (ctx: WorkloadRuleContext, state: S) => void | Promise<void>;
  when?: (state: S) => boolean;
  weight?: number;
  probability?: number;
}

export interface WorkloadInvariant<S> {
  check: (ctx: WorkloadRuleContext, state: S) => void | Promise<void>;
  alwaysCheck?: boolean;
  pauseFaults?: boolean;
}

export interface PrepareWorkloadOptions {
  engine?: WorkloadEngine;
  defaultEngine?: WorkloadEngine;
  hegel?: HegelModuleLike;
  generators?: HegelGeneratorsLike;
}

export interface PreparedWorkload {
  readonly engine: WorkloadEngine;
  readonly hegelVersion: string | null;
  readonly hegel?: HegelModuleLike;
  readonly generators?: HegelGeneratorsLike;
}

export interface RunWorkloadOptions<S> {
  engine?: WorkloadEngine;
  defaultEngine?: WorkloadEngine;
  prepared?: PreparedWorkload;
  hegel?: HegelModuleLike;
  generators?: HegelGeneratorsLike;
  initialState: () => S;
  rules: Readonly<
    Record<string, WorkloadRule<S> | ((ctx: WorkloadRuleContext, state: S) => void | Promise<void>)>
  >;
  invariants?: Readonly<
    Record<
      string,
      WorkloadInvariant<S> | ((ctx: WorkloadRuleContext, state: S) => void | Promise<void>)
    >
  >;
  legacy?: () => Promise<void> | void;
  stepCount?: number;
  maxEpisodes?: number;
  rethrowInvariantErrors?: boolean;
}

export interface SavescumSdk {
  isActive(): boolean;
  flush(): Promise<void>;
  close(): void;
  randomU32(): number;
  randomInt(maxExclusive: number): number;
  randomChoice<T>(items: readonly T[]): T;
  drawBool(trueProbability?: number): boolean;
  drawInt(min: number, max: number): number;
  drawBoundaryInt(min: number, max: number, options?: DrawBoundaryIntOptions): number;
  drawFloat(options?: DrawFloatOptions): number;
  drawAmount(options?: DrawAmountOptions & { allowStrings?: false }): number;
  drawAmount(options: DrawAmountOptions & { allowStrings: true }): number | string;
  drawAmount(options?: DrawAmountOptions): number | string;
  drawString(options?: DrawStringOptions): string;
  drawKeyPath(options?: DrawKeyPathOptions): string;
  drawChoice<T>(items: readonly T[]): T;
  drawWeighted<T>(entries: ReadonlyArray<readonly [weight: number, value: T]>): T;
  drawArray<T>(drawItem: () => T, options?: DrawArrayOptions): T[];
  eventuallyWithin(
    id: string,
    timeoutMs: number,
    probe: () => boolean | Promise<boolean>,
    options?: EventuallyWithinOptions
  ): Promise<boolean>;
  isScopedTransientError(err: unknown, options: ScopedErrorOptions): boolean;
  swarmProfile(featureCount: number, minActive?: number): boolean[];
  swarmFeatures<T extends string>(
    features: readonly T[],
    options?: SwarmFeaturesOptions
  ): Record<T, boolean>;
  reportSwarmFeatures(
    enabled: readonly string[],
    omitted: readonly string[],
    telemetryId?: string
  ): void;
  workloadEngine(defaultEngine?: WorkloadEngine): WorkloadEngine;
  prepareWorkload(options?: PrepareWorkloadOptions): Promise<PreparedWorkload>;
  runWorkload<S>(options: RunWorkloadOptions<S>): Promise<void>;
  setupComplete(): void;
  always(
    id: string,
    ok: boolean,
    detail?: AssertionDetail,
    options?: AssertionOptionInput
  ): void;
  alwaysLte(
    id: string,
    left: number,
    right: number,
    detail?: AssertionDetail,
    options?: AssertionOptionInput
  ): void;
  alwaysGte(
    id: string,
    left: number,
    right: number,
    detail?: AssertionDetail,
    options?: AssertionOptionInput
  ): void;
  sometimes(id: string, ok: boolean): void;
  reachable(id: string): void;
  explore(id: string, key: string): void;
  maximize(id: string, value: number): void;
  minimize(id: string, value: number): void;
  cov(edge: string): void;
  op(name: string, detail?: AssertionDetail): void;
  hostConfig(): Record<string, string>;
}

const MAX_TOKEN_LENGTH = 120;
const MAX_SIGNATURE_LENGTH = 64;
const MAX_DETAIL_LENGTH = 2048;
const MAX_DETAIL_DEPTH = 6;
const TRUNCATED_KEY = "_truncated";
const OMIT = Symbol("omit");
const WIRE_I64_MIN = -(1n << 63n);
const WIRE_I64_MAX = (1n << 63n) - 1n;
const WIRE_I64_UPPER_EXCLUSIVE = 9223372036854775808;
const WIRE_I64_LOWER_INCLUSIVE = -9223372036854775808;

function toWireI64(value: number): bigint {
  const truncated = Math.trunc(value);
  if (truncated >= WIRE_I64_UPPER_EXCLUSIVE) {
    return WIRE_I64_MAX;
  }
  if (truncated <= WIRE_I64_LOWER_INCLUSIVE) {
    return WIRE_I64_MIN;
  }
  return BigInt(truncated);
}

function sanitizeToken(value: string): string {
  const cleaned = value
    .replace(/[^A-Za-z0-9_.:/-]+/g, "_")
    .replace(/^_+|_+$/g, "");
  if (cleaned.length === 0) {
    return "empty";
  }
  const truncated = cleaned.slice(0, MAX_TOKEN_LENGTH).replace(/_+$/g, "");
  return truncated.length > 0 ? truncated : "empty";
}

function sanitizeSignature(value: string): string | undefined {
  const cleaned = value
    .replace(/[^A-Za-z0-9_.:/-]+/g, "_")
    .replace(/^_+|_+$/g, "");
  if (cleaned.length === 0) {
    return undefined;
  }
  const truncated = cleaned.slice(0, MAX_SIGNATURE_LENGTH).replace(/_+$/g, "");
  return truncated.length > 0 ? truncated : undefined;
}

function formatSignatureSuffix(options: AssertionOptionInput | undefined): string {
  if (options === undefined || options === null) {
    return "";
  }
  const raw = typeof options === "string" ? options : options.signature;
  if (typeof raw !== "string") {
    return "";
  }
  const clean = sanitizeSignature(raw);
  return clean === undefined ? "" : ` sig=${clean}`;
}

function compareLex(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

function escapeJsonWhitespace(json: string): string {
  return json.replace(/[\s\u0085\u007f-\u009f]/g, (ch) =>
    `\\u${ch.charCodeAt(0).toString(16).padStart(4, "0")}`
  );
}

function encodeJson(value: unknown): string {
  return escapeJsonWhitespace(JSON.stringify(value));
}

function normalizeDetailValue(
  value: unknown,
  depth: number,
  seen: Set<object>
): unknown {
  if (value === undefined) {
    return OMIT;
  }
  if (value === null || typeof value === "boolean" || typeof value === "string") {
    return value;
  }
  if (typeof value === "number") {
    if (!Number.isFinite(value)) {
      return String(value);
    }
    return Object.is(value, -0) ? 0 : value;
  }
  if (typeof value === "bigint") {
    return value.toString();
  }
  if (typeof value !== "object") {
    return OMIT;
  }

  if (seen.has(value)) {
    return "[Circular]";
  }
  if (depth >= MAX_DETAIL_DEPTH) {
    return "[MaxDepth]";
  }

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? "Invalid Date" : value.toISOString();
  }
  if (value instanceof RegExp) {
    return value.toString();
  }

  if (Array.isArray(value) || value instanceof Set) {
    seen.add(value);
    const out: unknown[] = [];
    for (const item of value) {
      const normalized = normalizeDetailValue(item, depth + 1, seen);
      out.push(normalized === OMIT ? null : normalized);
    }
    seen.delete(value);
    return out;
  }

  if (value instanceof Map) {
    seen.add(value);
    const entries: Array<[string, unknown]> = [];
    for (const [k, v] of value.entries()) {
      entries.push([String(k), v]);
    }
    entries.sort(([a], [b]) => compareLex(a, b));
    const out: Record<string, unknown> = {};
    for (const [k, v] of entries) {
      const normalized = normalizeDetailValue(v, depth + 1, seen);
      if (normalized !== OMIT) {
        out[k] = normalized;
      }
    }
    seen.delete(value);
    return out;
  }

  if (value instanceof Error) {
    const raw: Record<string, unknown> = {
      name: value.name,
      message: value.message,
    };
    for (const key of Object.keys(value)) {
      raw[key] = (value as unknown as Record<string, unknown>)[key];
    }
    return normalizeRecordEntries(value, raw, depth, seen, false);
  }

  const maybeToJson = (value as { toJSON?: unknown }).toJSON;
  if (typeof maybeToJson === "function") {
    seen.add(value);
    try {
      const converted = (maybeToJson as () => unknown).call(value);
      return normalizeDetailValue(converted, depth + 1, seen);
    } catch {
      return "[Unserializable]";
    } finally {
      seen.delete(value);
    }
  }

  return normalizeRecordEntries(value, value as Record<string, unknown>, depth, seen, true);
}

function normalizeRecordEntries(
  tracked: object,
  record: Record<string, unknown>,
  depth: number,
  seen: Set<object>,
  guardGetters: boolean
): Record<string, unknown> {
  seen.add(tracked);
  const out: Record<string, unknown> = {};
  for (const key of Object.keys(record).sort(compareLex)) {
    let prop: unknown;
    if (guardGetters) {
      try {
        prop = record[key];
      } catch {
        prop = "[Unreadable]";
      }
    } else {
      prop = record[key];
    }
    const normalized = normalizeDetailValue(prop, depth + 1, seen);
    if (normalized !== OMIT) {
      out[key] = normalized;
    }
  }
  seen.delete(tracked);
  return out;
}

function truncateJsonString(raw: string, maxEncodedLen: number): string | null {
  if (maxEncodedLen < 5) {
    return null;
  }
  const chars = Array.from(raw);
  let lo = 0;
  let hi = chars.length;
  while (lo < hi) {
    const mid = (lo + hi + 1) >>> 1;
    const candidate = encodeJson(`${chars.slice(0, mid).join("")}...`);
    if (candidate.length <= maxEncodedLen) {
      lo = mid;
    } else {
      hi = mid - 1;
    }
  }
  const result = encodeJson(`${chars.slice(0, lo).join("")}...`);
  return result.length <= maxEncodedLen ? result : null;
}

function serializeStructuredDetail(detail: Record<string, unknown>): string | null {
  const normalized = normalizeDetailValue(detail, 0, new Set());
  if (normalized === null || typeof normalized !== "object" || Array.isArray(normalized)) {
    return null;
  }
  const record = normalized as Record<string, unknown>;
  const keys = Object.keys(record);
  if (keys.length === 0) {
    return null;
  }

  const full = encodeJson(record);
  if (full.length <= MAX_DETAIL_LENGTH) {
    return full;
  }

  const kept = new Map<string, string>();
  kept.set(TRUNCATED_KEY, "true");
  let currentLen = 2 + encodeJson(TRUNCATED_KEY).length + 1 + 4;
  const skipped: string[] = [];

  for (const key of keys) {
    if (key === TRUNCATED_KEY) {
      continue;
    }
    const encKey = encodeJson(key);
    const encVal = encodeJson(record[key]);
    const delta = 1 + encKey.length + 1 + encVal.length;
    if (currentLen + delta <= MAX_DETAIL_LENGTH) {
      kept.set(key, encVal);
      currentLen += delta;
    } else {
      skipped.push(key);
    }
  }

  for (const key of skipped) {
    const val = record[key];
    if (typeof val !== "string") {
      continue;
    }
    const encKey = encodeJson(key);
    const overhead = 1 + encKey.length + 1;
    const availForVal = MAX_DETAIL_LENGTH - currentLen - overhead;
    if (availForVal < 12) {
      continue;
    }
    const truncatedVal = truncateJsonString(val, availForVal);
    if (truncatedVal !== null) {
      kept.set(key, truncatedVal);
      currentLen += overhead + truncatedVal.length;
    }
  }

  const sortedKeptKeys = Array.from(kept.keys()).sort(compareLex);
  const body = sortedKeptKeys
    .map((key) => `${encodeJson(key)}:${kept.get(key)}`)
    .join(",");
  return `{${body}}`;
}

function isSimpleDetailToken(value: string): boolean {
  return (
    value.length > 0 &&
    value.length <= MAX_TOKEN_LENGTH &&
    /^[A-Za-z0-9_.:/-]+$/.test(value) &&
    !value.startsWith("_") &&
    !value.endsWith("_")
  );
}

function formatDetailSuffix(detail: AssertionDetail | undefined): string {
  if (detail === undefined || detail === null) {
    return "";
  }
  if (typeof detail === "string") {
    const trimmed = detail.trim();
    if (trimmed.length === 0) {
      return "";
    }
    if (isSimpleDetailToken(trimmed)) {
      return ` detail=${trimmed}`;
    }
    const serialized = serializeStructuredDetail({ message: trimmed });
    return serialized === null ? "" : ` detail=${serialized}`;
  }
  if (typeof detail === "object") {
    const serialized = serializeStructuredDetail(detail);
    return serialized === null ? "" : ` detail=${serialized}`;
  }
  return "";
}

const DEFAULT_CHANNEL_PATH = "/dev/savescum";
const DEFAULT_CHOICE_PATH = "/dev/savescum-choice";
const DEFAULT_CONFIG_PATH = "/dev/savescum-config";
const DEFAULT_URANDOM_PATH = "/dev/urandom";
const DEFAULT_BRIDGE_TIMEOUT_MS = 5000;

interface FeatureOverrides {
  disabled: Set<string>;
  enabled: Set<string>;
}

function parseFeatureOverrideList(raw: string | undefined): Set<string> {
  const out = new Set<string>();
  if (!raw) {
    return out;
  }
  for (const part of raw.split(",")) {
    const trimmed = part.trim();
    if (trimmed.length > 0) {
      out.add(trimmed);
      out.add(sanitizeToken(trimmed));
    }
  }
  return out;
}

function readFeatureOverrides(cfg: Record<string, string>): FeatureOverrides {
  return {
    disabled: parseFeatureOverrideList(
      cfg.disable_features ?? process.env.SAVESCUM_DISABLE_FEATURES
    ),
    enabled: parseFeatureOverrideList(cfg.enable_features ?? process.env.SAVESCUM_ENABLE_FEATURES),
  };
}

function tryOpen(path: string, flags: number): number | null {
  try {
    return fs.openSync(path, flags, 0o666);
  } catch {
    return null;
  }
}

function parseHostConfigText(text: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (line.length === 0 || line.startsWith("#")) {
      continue;
    }
    const eq = line.indexOf("=");
    if (eq <= 0) {
      continue;
    }
    const key = line.slice(0, eq).trim();
    const value = line.slice(eq + 1).trim();
    if (key.length > 0) {
      out[key] = value;
    }
  }
  return out;
}

function normalizeBridgeUrl(raw: string | null | undefined): string | null {
  if (!raw) {
    return null;
  }
  const trimmed = raw.trim().replace(/\/+$/, "");
  return trimmed.length > 0 ? trimmed : null;
}

interface SdkTransport {
  isActive(): boolean;
  emitLine(line: string, preferBridge?: boolean): void;
  flush(): Promise<void>;
  close(): void;
  randomU32(): number;
  readHostConfig(): Record<string, string>;
}

function createTransport(options: SdkOptions): SdkTransport {
  const envChannel = process.env.SAVESCUM_CHANNEL_PATH?.trim() || null;
  const resolvedChannelPath =
    options.channelPath === undefined
      ? (envChannel ?? DEFAULT_CHANNEL_PATH)
      : options.channelPath;
  const shouldCreateChannel =
    options.createChannel ??
    (options.channelPath !== undefined
      ? options.channelPath !== null && options.channelPath !== DEFAULT_CHANNEL_PATH
      : envChannel !== null);
  const channelFlags = shouldCreateChannel
    ? fs.constants.O_WRONLY | fs.constants.O_CREAT | fs.constants.O_APPEND
    : fs.constants.O_WRONLY;

  let channelFd =
    resolvedChannelPath !== null ? tryOpen(resolvedChannelPath, channelFlags) : null;

  const bridgeUrl =
    options.bridgeUrl === undefined
      ? normalizeBridgeUrl(process.env.SAVESCUM_BRIDGE_URL)
      : normalizeBridgeUrl(options.bridgeUrl);
  const bridgeTimeoutMs =
    typeof options.bridgeTimeoutMs === "number" &&
    Number.isFinite(options.bridgeTimeoutMs) &&
    options.bridgeTimeoutMs > 0
      ? Math.trunc(options.bridgeTimeoutMs)
      : DEFAULT_BRIDGE_TIMEOUT_MS;

  const envChoice = process.env.SAVESCUM_CHOICE_PATH?.trim() || null;
  const explicitUrandom = options.urandomPath !== undefined;
  let randomFd: number | null = null;
  if (options.choicePath !== undefined) {
    if (options.choicePath !== null) {
      randomFd = tryOpen(options.choicePath, fs.constants.O_RDONLY);
    }
  } else if (!explicitUrandom) {
    const choiceCandidate = envChoice ?? DEFAULT_CHOICE_PATH;
    randomFd = tryOpen(choiceCandidate, fs.constants.O_RDONLY);
  }
  if (randomFd === null) {
    const resolvedUrandomPath =
      options.urandomPath === undefined ? DEFAULT_URANDOM_PATH : options.urandomPath;
    if (resolvedUrandomPath !== null) {
      randomFd = tryOpen(resolvedUrandomPath, fs.constants.O_RDONLY);
    }
  }

  const envConfig = process.env.SAVESCUM_CONFIG_PATH?.trim() || null;
  const resolvedConfigPath =
    options.configPath === undefined ? (envConfig ?? DEFAULT_CONFIG_PATH) : options.configPath;

  const fetchFn: FetchLike | null =
    options.fetchImpl ??
    (typeof globalThis.fetch === "function"
      ? (input, init) => (globalThis.fetch as unknown as FetchLike)(input, init)
      : null);

  const randBuf = Buffer.allocUnsafe(4);
  let pendingBridge: Promise<void> = Promise.resolve();

  function isActive(): boolean {
    return channelFd !== null || bridgeUrl !== null;
  }

  function readHostConfig(): Record<string, string> {
    if (resolvedConfigPath === null) {
      return {};
    }
    try {
      const text = fs.readFileSync(resolvedConfigPath, "utf8");
      return text.length > 0 ? parseHostConfigText(text) : {};
    } catch {
      return {};
    }
  }

  function writeChannelSync(line: string): void {
    if (channelFd === null) {
      return;
    }
    try {
      fs.writeSync(channelFd, `${line}\n`);
    } catch {
      // Never crash the program under test if the channel disappears.
    }
  }

  function postToBridge(line: string): void {
    if (!bridgeUrl) {
      return;
    }
    if (!fetchFn) {
      writeChannelSync(line);
      return;
    }
    const url = `${bridgeUrl}/sdk`;
    pendingBridge = pendingBridge
      .then(async () => {
        try {
          const signal =
            typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function"
              ? AbortSignal.timeout(bridgeTimeoutMs)
              : undefined;
          const response = await fetchFn(url, {
            method: "POST",
            headers: { "content-type": "text/plain" },
            body: `${line}\n`,
            ...(signal ? { signal } : {}),
          });
          if (response.body && typeof response.body.cancel === "function") {
            await response.body.cancel().catch(() => {});
          }
          if (!response.ok) {
            throw new Error(`bridge returned HTTP ${response.status}`);
          }
        } catch {
          writeChannelSync(line);
        }
      })
      .catch(() => {});
  }

  function emitLine(line: string, preferBridge = false): void {
    if (preferBridge && bridgeUrl) {
      postToBridge(line);
      return;
    }
    if (channelFd !== null) {
      writeChannelSync(line);
      return;
    }
    if (bridgeUrl) {
      postToBridge(line);
    }
  }

  async function flush(): Promise<void> {
    await pendingBridge;
  }

  function close(): void {
    if (channelFd !== null) {
      try {
        fs.closeSync(channelFd);
      } catch {
        // Ignore already-closed descriptors.
      }
      channelFd = null;
    }
    if (randomFd !== null) {
      try {
        fs.closeSync(randomFd);
      } catch {
        // Ignore already-closed descriptors.
      }
      randomFd = null;
    }
  }

  function randomU32(): number {
    if (randomFd !== null) {
      let offset = 0;
      try {
        while (offset < 4) {
          const n = fs.readSync(randomFd, randBuf, offset, 4 - offset, null);
          if (n <= 0) {
            break;
          }
          offset += n;
        }
      } catch {
        offset = 0;
      }
      if (offset === 4) {
        return randBuf.readUInt32LE(0);
      }
    }
    return Math.floor(Math.random() * 0x1_0000_0000) >>> 0;
  }

  return { isActive, emitLine, flush, close, randomU32, readHostConfig };
}

const NUMERIC_AMOUNT_EDGE_CASES: readonly number[] = [
  0,
  -0,
  -1,
  0.01,
  0.005,
  0.001,
  0.1 + 0.2,
  1e-7,
  1e-8,
  99.999,
  1e16,
  Number.MAX_SAFE_INTEGER,
  9007199254740992,
  1e21,
  Number.NaN,
  Infinity,
  -Infinity,
];

const STRING_AMOUNT_EDGE_CASES: readonly string[] = [
  "0",
  "-0",
  "-1",
  "0.00",
  "0.005",
  "0.0001",
  "1e2",
  "1e-7",
  "1E+2",
  "0100",
  "+50",
  " 50 ",
  "50.00",
  "100.005",
  "1,000",
  "1_000",
  "9007199254740993",
  "NaN",
  "Infinity",
  "",
  "   ",
];

const DEFAULT_STRING_ALPHABET =
  "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_-";

const STRING_EDGE_CASES: readonly string[] = [
  "",
  " ",
  "\t\n",
  "0",
  "-0",
  "-1",
  "1e-7",
  "1e2",
  "0100",
  "+50",
  "NaN",
  "null",
  "undefined",
  "__proto__",
  "'\"\\",
  "\u0000",
];

function buildIntEdgeTable(min: number, max: number): number[] {
  const simplest = min <= 0 && max >= 0 ? 0 : min > 0 ? min : max;
  const candidates = [
    simplest,
    min,
    max,
    0,
    1,
    -1,
    min + 1,
    max - 1,
    2,
    -2,
    10,
    100,
    127,
    128,
    255,
    256,
    32767,
    32768,
    65535,
    65536,
    0x7fff_ffff,
    -0x8000_0000,
    Number.MAX_SAFE_INTEGER,
    Number.MIN_SAFE_INTEGER,
  ];
  const seen = new Set<number>();
  const out: number[] = [];
  for (const value of candidates) {
    if (value >= min && value <= max && !seen.has(value)) {
      seen.add(value);
      out.push(value);
    }
  }
  return out;
}

const DEFAULT_KEY_PATH_SEGMENTS: readonly string[] = [
  "a",
  "b",
  "app-1",
  "app_1",
  "ns-a",
  "ns_a",
  "item%1",
  "itemx1",
  "k0",
  "k1",
];

const SIMPLE_KEY_PATH_SEGMENTS: readonly string[] = ["a", "b", "app-1", "k0", "k1"];

function buildKeyPathSegmentPool(
  segments: readonly string[] | undefined,
  allowMetacharacters: boolean
): string[] {
  if (!segments || segments.length === 0) {
    return [...(allowMetacharacters ? DEFAULT_KEY_PATH_SEGMENTS : SIMPLE_KEY_PATH_SEGMENTS)];
  }
  const seen = new Set<string>();
  const out: string[] = [];
  const pushUnique = (seg: string): void => {
    if (seg.length > 0 && !seen.has(seg)) {
      seen.add(seg);
      out.push(seg);
    }
  };
  for (const seg of segments) {
    pushUnique(seg);
  }
  if (allowMetacharacters) {
    for (const seg of segments) {
      if (seg.includes("-")) {
        pushUnique(seg.replaceAll("-", "_"));
      } else if (seg.includes("_")) {
        pushUnique(seg.replaceAll("_", "-"));
      }
      if (seg.length >= 2) {
        pushUnique(`${seg.slice(0, 1)}%${seg.slice(1)}`);
      }
    }
  }
  return out.length > 0 ? out : ["a"];
}

interface ChoiceGenerators {
  randomInt(maxExclusive: number): number;
  randomChoice<T>(items: readonly T[]): T;
  drawBool(trueProbability?: number): boolean;
  drawInt(min: number, max: number): number;
  drawBoundaryInt(min: number, max: number, options?: DrawBoundaryIntOptions): number;
  drawFloat(options?: DrawFloatOptions): number;
  drawAmount(options?: DrawAmountOptions & { allowStrings?: false }): number;
  drawAmount(options: DrawAmountOptions & { allowStrings: true }): number | string;
  drawAmount(options?: DrawAmountOptions): number | string;
  drawString(options?: DrawStringOptions): string;
  drawKeyPath(options?: DrawKeyPathOptions): string;
  drawChoice<T>(items: readonly T[]): T;
  drawWeighted<T>(entries: ReadonlyArray<readonly [weight: number, value: T]>): T;
  drawArray<T>(drawItem: () => T, options?: DrawArrayOptions): T[];
  swarmProfile(featureCount: number, minActive?: number): boolean[];
  swarmFeaturesMask(features: readonly string[], options?: SwarmFeaturesOptions): boolean[];
}

function createChoiceGenerators(randomU32: () => number): ChoiceGenerators {
  function randomInt(maxExclusive: number): number {
    const bound = Math.trunc(maxExclusive);
    if (!(bound > 1)) {
      return 0;
    }
    return randomU32() % bound;
  }

  function randomChoice<T>(items: readonly T[]): T {
    if (items.length === 0) {
      throw new RangeError("randomChoice requires a non-empty array");
    }
    return items[randomInt(items.length)] as T;
  }

  function drawBool(trueProbability = 0.5): boolean {
    const raw = randomU32();
    if (trueProbability <= 0 || raw === 0) {
      return false;
    }
    if (trueProbability >= 1) {
      return true;
    }
    const threshold = Math.floor((1 - trueProbability) * 0x1_0000_0000);
    return raw >= threshold;
  }

  function drawInt(min: number, max: number): number {
    const lo = Math.trunc(min);
    const hi = Math.trunc(max);
    if (!Number.isSafeInteger(lo) || !Number.isSafeInteger(hi) || lo > hi) {
      throw new RangeError(
        `drawInt requires safe integer bounds with min <= max, got [${min}, ${max}]`
      );
    }
    if (lo === hi) {
      return lo;
    }
    const raw = randomU32();
    const edges = buildIntEdgeTable(lo, hi);
    if (raw < edges.length) {
      return edges[raw] as number;
    }
    const span = hi - lo + 1;
    const tag = raw >>> 24;
    if (tag < 48) {
      return edges[raw % edges.length] as number;
    }
    if (tag < 112) {
      const bitWidth = 1 + ((raw >>> 16) & 15);
      const smallBound = Math.min(span, 1 << bitWidth);
      const offset = (raw & 0xffff) % smallBound;
      const simplest = edges[0] as number;
      if (simplest === 0 && lo < 0 && hi > 0 && ((raw >>> 20) & 1) === 1) {
        const neg = -offset;
        if (neg >= lo) {
          return neg;
        }
      }
      const pos = simplest + offset;
      if (pos <= hi) {
        return pos;
      }
      return Math.max(lo, simplest - offset);
    }
    if (span <= 0x1_0000_0000) {
      return lo + (raw % span);
    }
    const hiWord = randomU32();
    const combined = (hiWord & 0x001f_ffff) * 0x1_0000_0000 + raw;
    return lo + (combined % span);
  }

  function drawFloat(options: DrawFloatOptions = {}): number {
    const min = options.min ?? -1e6;
    const max = options.max ?? 1e6;
    if (!Number.isFinite(min) || !Number.isFinite(max) || min > max) {
      throw new RangeError(
        `drawFloat requires finite bounds with min <= max, got [${min}, ${max}]`
      );
    }
    const allowNan = options.allowNan ?? false;
    const allowInfinity = options.allowInfinity ?? false;
    const allowNegativeZero = options.allowNegativeZero ?? (min <= 0 && max >= 0);

    const simplest = min <= 0 && max >= 0 ? 0 : min > 0 ? min : max;
    const edges: number[] = [simplest];
    const finiteCandidates = [
      min,
      max,
      0,
      1,
      -1,
      0.5,
      -0.5,
      0.1,
      0.2,
      0.1 + 0.2,
      0.01,
      0.005,
      0.001,
      1e-7,
      1e-15,
      Number.EPSILON,
      Number.MIN_VALUE,
      99.999,
      Number.MAX_SAFE_INTEGER,
    ];
    for (const candidate of finiteCandidates) {
      if (candidate >= min && candidate <= max && !edges.includes(candidate)) {
        edges.push(candidate);
      }
    }
    if (allowNegativeZero && min <= 0 && max >= 0) {
      edges.push(-0);
    }
    if (allowInfinity) {
      edges.push(Infinity, -Infinity);
    }
    if (allowNan) {
      edges.push(Number.NaN);
    }

    const raw = randomU32();
    if (raw < edges.length) {
      return edges[raw] as number;
    }
    const tag = raw >>> 24;
    if (tag < 64) {
      return edges[raw % edges.length] as number;
    }
    const unit = raw / 0x1_0000_0000;
    return min + unit * (max - min);
  }

  function drawAmount(options?: DrawAmountOptions & { allowStrings?: false }): number;
  function drawAmount(options: DrawAmountOptions & { allowStrings: true }): number | string;
  function drawAmount(options: DrawAmountOptions = {}): number | string {
    const min = options.min ?? 1;
    const max = options.max ?? 1000;
    const decimals = Math.max(0, Math.min(6, Math.trunc(options.decimals ?? 2)));
    const allowStrings = options.allowStrings ?? false;
    const allowEdgeCases = options.allowEdgeCases ?? true;
    const simplest = min > 0 ? min : Math.min(1, max);

    const edges: Array<number | string> = [simplest];
    if (allowEdgeCases) {
      edges.push(...NUMERIC_AMOUNT_EDGE_CASES);
      if (allowStrings) {
        edges.push(...STRING_AMOUNT_EDGE_CASES);
      }
    }

    const raw = randomU32();
    if (raw < edges.length) {
      return edges[raw] as number | string;
    }
    const tag = raw >>> 24;
    if (allowEdgeCases && tag < 64) {
      return edges[raw % edges.length] as number | string;
    }
    const scale = 10 ** decimals;
    const loUnits = Math.round(min * scale);
    const hiUnits = Math.max(loUnits, Math.round(max * scale));
    const span = hiUnits - loUnits + 1;
    const units = loUnits + (raw % span);
    const amount = decimals === 0 ? units : units / scale;
    if (allowStrings && (tag & 1) === 1) {
      return decimals === 0 ? String(amount) : amount.toFixed(decimals);
    }
    return amount;
  }

  function drawString(options: DrawStringOptions = {}): string {
    const minLength = Math.max(0, Math.trunc(options.minLength ?? 0));
    const maxLength = Math.max(minLength, Math.trunc(options.maxLength ?? 24));
    const alphabet =
      options.alphabet && options.alphabet.length > 0
        ? options.alphabet
        : DEFAULT_STRING_ALPHABET;
    const allowEdgeCases = options.allowEdgeCases ?? true;
    const simplest = alphabet[0]!.repeat(minLength);

    const edges: string[] = [simplest];
    if (allowEdgeCases) {
      for (const candidate of STRING_EDGE_CASES) {
        if (
          candidate.length >= minLength &&
          candidate.length <= maxLength &&
          !edges.includes(candidate)
        ) {
          edges.push(candidate);
        }
      }
    }

    const raw = randomU32();
    if (raw < edges.length) {
      return edges[raw] as string;
    }
    const tag = raw >>> 24;
    if (allowEdgeCases && tag < 48) {
      return edges[raw % edges.length] as string;
    }
    const lenSpan = maxLength - minLength + 1;
    const length = minLength + (raw % lenSpan);
    let out = "";
    for (let i = 0; i < length; i++) {
      out += alphabet[randomU32() % alphabet.length];
    }
    return out;
  }

  function drawChoice<T>(items: readonly T[]): T {
    if (items.length === 0) {
      throw new RangeError("drawChoice requires a non-empty array");
    }
    const raw = randomU32();
    return items[raw % items.length] as T;
  }

  function drawWeighted<T>(entries: ReadonlyArray<readonly [weight: number, value: T]>): T {
    if (entries.length === 0) {
      throw new RangeError("drawWeighted requires at least one entry");
    }
    let totalWeight = 0;
    for (const [weight] of entries) {
      if (!Number.isFinite(weight) || weight <= 0) {
        throw new RangeError(`drawWeighted requires positive weights, got ${weight}`);
      }
      totalWeight += weight;
    }
    const raw = randomU32();
    if (raw === 0) {
      return entries[0]![1];
    }
    let pick = (raw / 0x1_0000_0000) * totalWeight;
    for (const [weight, value] of entries) {
      pick -= weight;
      if (pick < 0) {
        return value;
      }
    }
    return entries[entries.length - 1]![1];
  }

  function drawArray<T>(drawItem: () => T, options: DrawArrayOptions = {}): T[] {
    const minLength = Math.max(0, Math.trunc(options.minLength ?? 0));
    const maxLength = Math.max(minLength, Math.trunc(options.maxLength ?? 8));
    const raw = randomU32();
    const length =
      minLength === maxLength ? minLength : minLength + (raw % (maxLength - minLength + 1));
    const out: T[] = [];
    for (let i = 0; i < length; i++) {
      out.push(drawItem());
    }
    return out;
  }

  function fillInactiveUniformly(mask: boolean[], activeCount: number, required: number): void {
    if (activeCount >= required) {
      return;
    }
    const inactive: number[] = [];
    for (let i = 0; i < mask.length; i++) {
      if (!mask[i]) {
        inactive.push(i);
      }
    }
    let active = activeCount;
    while (active < required && inactive.length > 0) {
      const pick = randomInt(inactive.length);
      const idx = inactive[pick]!;
      mask[idx] = true;
      inactive.splice(pick, 1);
      active += 1;
    }
  }

  function swarmProfile(featureCount: number, minActive = 1): boolean[] {
    const count = Math.max(0, Math.trunc(featureCount));
    if (count === 0) {
      return [];
    }
    const required = Math.max(0, Math.min(count, Math.trunc(minActive)));
    const raw = randomU32();
    const mask: boolean[] = [];
    let active = 0;
    for (let i = 0; i < count; i++) {
      const bit = i < 32 ? ((raw >>> i) & 1) === 1 : (randomU32() & 1) === 1;
      mask.push(bit);
      if (bit) {
        active += 1;
      }
    }
    fillInactiveUniformly(mask, active, required);
    return mask;
  }

  function swarmFeaturesMask(
    features: readonly string[],
    options: SwarmFeaturesOptions = {}
  ): boolean[] {
    const count = features.length;
    if (count === 0) {
      return [];
    }
    const required = Math.max(0, Math.min(count, Math.trunc(options.minActive ?? 1)));
    const defaultProb = Math.max(0, Math.min(1, options.defaultProbability ?? 0.5));
    const allOnProb = Math.max(0, Math.min(1, options.allOnProbability ?? 0.1));
    const probabilities = options.probabilities ?? {};

    if (allOnProb > 0 && drawBool(allOnProb)) {
      return new Array<boolean>(count).fill(true);
    }

    const mask: boolean[] = [];
    let active = 0;
    for (let i = 0; i < count; i++) {
      const name = features[i]!;
      const rawProb = probabilities[name];
      const prob =
        rawProb !== undefined && Number.isFinite(rawProb)
          ? Math.max(0, Math.min(1, rawProb))
          : defaultProb;
      const enabled = prob >= 1 ? true : prob <= 0 ? false : drawBool(prob);
      mask.push(enabled);
      if (enabled) {
        active += 1;
      }
    }
    fillInactiveUniformly(mask, active, required);
    return mask;
  }

  function drawBoundaryInt(
    min: number,
    max: number,
    options: DrawBoundaryIntOptions = {}
  ): number {
    const lo = Math.trunc(min);
    const hi = Math.trunc(max);
    if (!Number.isSafeInteger(lo) || !Number.isSafeInteger(hi) || lo > hi) {
      throw new RangeError(
        `drawBoundaryInt requires safe integer bounds with min <= max, got [${min}, ${max}]`
      );
    }
    const prob = Math.max(0, Math.min(1, options.outOfRangeProbability ?? 0.15));
    const defaults = [-1, 0, lo - 1, hi + 1].filter((v) => Number.isSafeInteger(v));
    const rawProbes = options.outOfRangeValues ?? defaults;
    const probes: number[] = [];
    const seen = new Set<number>();
    for (const v of rawProbes) {
      const iv = Math.trunc(v);
      if (Number.isSafeInteger(iv) && !seen.has(iv)) {
        seen.add(iv);
        probes.push(iv);
      }
    }
    if (prob > 0 && probes.length > 0 && drawBool(prob)) {
      return drawChoice(probes);
    }
    return drawInt(lo, hi);
  }

  function drawKeyPath(options: DrawKeyPathOptions = {}): string {
    const rawPrefix = options.prefix ?? "/";
    const normalizedPrefix = rawPrefix.endsWith("/") ? rawPrefix : `${rawPrefix}/`;
    const minDepth = Math.max(1, Math.trunc(options.minDepth ?? 1));
    const maxDepth = Math.max(minDepth, Math.trunc(options.maxDepth ?? 2));
    const allowMetacharacters = options.allowMetacharacters ?? true;
    const pool = buildKeyPathSegmentPool(options.segments, allowMetacharacters);

    const depth = drawInt(minDepth, maxDepth);
    const parts: string[] = [];
    for (let i = 0; i < depth; i++) {
      parts.push(drawChoice(pool));
    }
    let out = `${normalizedPrefix}${parts.join("/")}`;
    if (options.allowTrailingSlash && drawBool(0.15)) {
      out += "/";
    }
    if (options.allowTrailingNull && drawBool(0.12)) {
      out += "\u0000";
    }
    return out;
  }

  return {
    randomInt,
    randomChoice,
    drawBool,
    drawInt,
    drawBoundaryInt,
    drawFloat,
    drawAmount,
    drawString,
    drawKeyPath,
    drawChoice,
    drawWeighted,
    drawArray,
    swarmProfile,
    swarmFeaturesMask,
  };
}

const HEGEL_DYNAMIC_MODULE = "@hegeldev/hegel";
const HEGEL_DYNAMIC_GENERATORS = "@hegeldev/hegel/generators";

class AssumeRejectedError extends Error {
  constructor() {
    super("workload rule assumption rejected");
  }
}

function resolveWorkloadEngine(
  defaultEngine: WorkloadEngine = "legacy",
  envValue?: string | null
): WorkloadEngine {
  const raw = (envValue ?? process.env.SAVESCUM_WORKLOAD_ENGINE ?? "").trim().toLowerCase();
  if (raw === "legacy") {
    return "legacy";
  }
  if (raw === "swarm") {
    return "swarm";
  }
  if (raw === "hegel" || raw === "libhegel") {
    return "libhegel";
  }
  return defaultEngine;
}

async function loadHegelModules(
  options?: Pick<PrepareWorkloadOptions, "hegel" | "generators">
): Promise<{ hegel: HegelModuleLike; generators: HegelGeneratorsLike }> {
  if (options?.hegel && options?.generators) {
    return { hegel: options.hegel, generators: options.generators };
  }
  const hegelMod = options?.hegel ?? ((await import(HEGEL_DYNAMIC_MODULE)) as HegelModuleLike);
  const genMod =
    options?.generators ?? ((await import(HEGEL_DYNAMIC_GENERATORS)) as HegelGeneratorsLike);
  return { hegel: hegelMod, generators: genMod };
}

async function warmupHegelEngine(
  hegel: HegelModuleLike,
  generators: HegelGeneratorsLike
): Promise<string | null> {
  try {
    await hegel.testAsync(
      async (tc) => {
        await hegel.stateful.runAsync(
          tc,
          {
            rules: {
              warmup: async (t: HegelTestCaseLike, s: { n: number }) => {
                s.n += t.draw<number>(generators.integers({ minValue: 1, maxValue: 2 }));
                const flag = t.draw<boolean>(generators.booleans());
                const pick = t.draw<string>(generators.sampledFrom(["a", "b"]));
                if (!flag && pick === "z") {
                  t.assume(false);
                }
              },
              rejected: async (t: HegelTestCaseLike, s: { n: number }) => {
                t.assume(s.n > 100);
              },
            },
          },
          { n: 0 },
          { stepCount: 2 }
        );
      },
      {
        profile: "workload",
        seed: 1,
        testCases: 1,
        unboundedChoices: true,
        database: hegel.Database.disabled,
        phases: [hegel.Phase.Generate],
        verbosity: hegel.Verbosity.Quiet,
      }
    );
    return typeof hegel.engineVersion === "function" ? hegel.engineVersion() : null;
  } catch {
    return null;
  }
}

async function prepareWorkloadForSdk(
  sdk: SavescumSdk,
  options: PrepareWorkloadOptions = {}
): Promise<PreparedWorkload> {
  const engine = resolveWorkloadEngine(options.defaultEngine ?? "legacy", options.engine);
  if (engine !== "libhegel") {
    return { engine, hegelVersion: null };
  }
  const { hegel, generators } = await loadHegelModules(options);
  const hegelVersion = await warmupHegelEngine(hegel, generators);
  if (hegelVersion) {
    sdk.explore("hegel_engine", hegelVersion);
  }
  return { engine, hegelVersion, hegel, generators };
}

function createSdkRuleContext(sdk: SavescumSdk): WorkloadRuleContext {
  return {
    assume(condition: boolean): void {
      if (!condition) {
        throw new AssumeRejectedError();
      }
    },
    op(name: string, detail?: AssertionDetail): void {
      sdk.op(name, detail);
    },
    drawBool(trueProbability?: number): boolean {
      return sdk.drawBool(trueProbability);
    },
    drawInt(min: number, max: number): number {
      return sdk.drawInt(min, max);
    },
    drawChoice<T>(items: readonly T[]): T {
      return sdk.drawChoice(items);
    },
    drawString(options?: DrawStringOptions): string {
      return sdk.drawString(options);
    },
    drawAmount(options?: DrawAmountOptions): number | string {
      return sdk.drawAmount(options);
    },
  };
}

function createHegelRuleContext(
  sdk: SavescumSdk,
  tc: HegelTestCaseLike,
  gs: HegelGeneratorsLike
): WorkloadRuleContext {
  return {
    tc,
    assume(condition: boolean): void {
      tc.assume(condition);
    },
    op(name: string, detail?: AssertionDetail): void {
      sdk.op(name, detail);
    },
    drawBool(trueProbability?: number): boolean {
      if (trueProbability === undefined || trueProbability === 0.5) {
        return tc.draw(gs.booleans());
      }
      const p = Math.max(0, Math.min(1, trueProbability));
      if (p <= 0) return false;
      if (p >= 1) return true;
      return tc.draw<number>(gs.integers({ minValue: 0, maxValue: 9999 })) < Math.round(p * 10000);
    },
    drawInt(min: number, max: number): number {
      const lo = Math.trunc(min);
      const hi = Math.trunc(max);
      if (lo >= hi) {
        return lo;
      }
      return tc.draw(gs.integers({ minValue: lo, maxValue: hi }));
    },
    drawChoice<T>(items: readonly T[]): T {
      if (items.length === 0) {
        throw new RangeError("drawChoice requires a non-empty array");
      }
      return tc.draw(gs.sampledFrom(items));
    },
    drawString(options?: DrawStringOptions): string {
      if (typeof gs.text === "function") {
        return tc.draw(
          gs.text({
            minSize: options?.minLength ?? 0,
            maxSize: options?.maxLength ?? 16,
          })
        );
      }
      return sdk.drawString(options);
    },
    drawAmount(options?: DrawAmountOptions): number | string {
      if (options?.allowStrings) {
        const mode = tc.draw(gs.integers({ minValue: 0, maxValue: 3 }));
        if (mode === 0) {
          return tc.draw(gs.sampledFrom(STRING_AMOUNT_EDGE_CASES));
        }
      }
      const min = Math.trunc(options?.min ?? 1);
      const max = Math.trunc(options?.max ?? 200);
      return tc.draw(gs.integers({ minValue: min, maxValue: max }));
    },
  };
}

function normalizeRule<S>(
  rule: WorkloadRule<S> | ((ctx: WorkloadRuleContext, state: S) => void | Promise<void>)
): WorkloadRule<S> {
  return typeof rule === "function" ? { apply: rule } : rule;
}

function normalizeInvariant<S>(
  inv: WorkloadInvariant<S> | ((ctx: WorkloadRuleContext, state: S) => void | Promise<void>)
): WorkloadInvariant<S> {
  return typeof inv === "function" ? { check: inv } : inv;
}

function filterRulesByHostConfig<S>(
  sdk: SavescumSdk,
  entries: ReadonlyArray<readonly [string, WorkloadRule<S>]>
): ReadonlyArray<readonly [string, WorkloadRule<S>]> {
  const { disabled, enabled } = readFeatureOverrides(sdk.hostConfig());
  if (disabled.size === 0 && enabled.size === 0) {
    return entries;
  }
  const filtered = entries.filter(([name]) => {
    const clean = sanitizeToken(name);
    if (enabled.size > 0 && !enabled.has(name) && !enabled.has(clean)) {
      return false;
    }
    if (disabled.has(name) || disabled.has(clean)) {
      return false;
    }
    return true;
  });
  return filtered.length > 0 ? filtered : entries;
}

async function runWorkloadForSdk<S>(
  sdk: SavescumSdk,
  options: RunWorkloadOptions<S>
): Promise<void> {
  const engine =
    options.prepared?.engine ??
    resolveWorkloadEngine(options.defaultEngine ?? "legacy", options.engine);
  sdk.explore("workload_engine", engine);

  if (engine === "legacy" && options.legacy) {
    await options.legacy();
    return;
  }

  const allRuleEntries = Object.entries(options.rules).map(
    ([name, raw]) => [name, normalizeRule(raw)] as const
  );
  if (allRuleEntries.length === 0) {
    throw new RangeError("runWorkload requires at least one rule");
  }
  const ruleEntries = filterRulesByHostConfig(sdk, allRuleEntries);
  const invariantEntries = Object.entries(options.invariants ?? {}).map(
    ([name, raw]) => [name, normalizeInvariant(raw)] as const
  );

  if (engine === "libhegel") {
    const loaded =
      options.prepared?.hegel && options.prepared?.generators
        ? { hegel: options.prepared.hegel, generators: options.prepared.generators }
        : await loadHegelModules(options);
    const { hegel, generators } = loaded;
    const stepCount = Math.max(1, Math.trunc(options.stepCount ?? 2000));
    const maxEpisodes = options.maxEpisodes ?? Number.POSITIVE_INFINITY;
    const allRuleNames = allRuleEntries.map(([name]) => name);

    let episode = 0;
    while (episode < maxEpisodes) {
      episode += 1;
      const seenRules = new Set<string>();
      let stepsInEpisode = 0;
      let reportedMidEpisode = false;

      const reportObservedFeatures = (): void => {
        const enabled = allRuleNames.filter((n) => seenRules.has(n));
        const omitted = allRuleNames.filter((n) => !seenRules.has(n));
        sdk.reportSwarmFeatures(enabled, omitted);
      };

      const hegelRules: Record<
        string,
        { apply: (tc: HegelTestCaseLike, state: S) => Promise<void>; weight?: number }
      > = {};
      for (const [name, rule] of ruleEntries) {
        hegelRules[name] = {
          weight: rule.weight,
          apply: async (tc: HegelTestCaseLike, state: S) => {
            if (rule.when && !rule.when(state)) {
              tc.assume(false);
              return;
            }
            const ctx = createHegelRuleContext(sdk, tc, generators);
            sdk.op(name);
            await rule.apply(ctx, state);
            seenRules.add(name);
            stepsInEpisode += 1;
            if (!reportedMidEpisode && stepsInEpisode >= 24) {
              reportedMidEpisode = true;
              reportObservedFeatures();
            }
          },
        };
      }

      const hegelInvariants: Record<
        string,
        {
          check: (tc: HegelTestCaseLike, state: S) => Promise<void>;
          alwaysCheck?: boolean;
          pauseFaults?: boolean;
        }
      > = {};
      for (const [name, inv] of invariantEntries) {
        hegelInvariants[name] = {
          alwaysCheck: inv.alwaysCheck,
          pauseFaults: inv.pauseFaults,
          check: async (tc: HegelTestCaseLike, state: S) => {
            const ctx = createHegelRuleContext(sdk, tc, generators);
            try {
              await inv.check(ctx, state);
            } catch (err) {
              sdk.always(name, false, err instanceof Error ? err.message : String(err));
              if (options.rethrowInvariantErrors) {
                throw err;
              }
            }
          },
        };
      }

      await hegel.testAsync(
        async (tc) => {
          const state = options.initialState();
          await hegel.stateful.runAsync(
            tc,
            { rules: hegelRules, invariants: hegelInvariants },
            state,
            { stepCount }
          );
          reportObservedFeatures();
        },
        {
          profile: "workload",
          testCases: 1,
          unboundedChoices: true,
          phases: [hegel.Phase.Generate],
          verbosity: hegel.Verbosity.Quiet,
        }
      );
    }
    return;
  }

  // "swarm" (per-run feature omission via sdk.swarmFeatures) or fallback "legacy" (all rules on)
  const activeRuleEntries =
    engine === "swarm"
      ? (() => {
          const probabilities: Record<string, number> = {};
          for (const [name, rule] of allRuleEntries) {
            if (rule.probability !== undefined) {
              probabilities[name] = rule.probability;
            }
          }
          const mask = sdk.swarmFeatures(
            allRuleEntries.map(([name]) => name),
            { minActive: 1, allOnProbability: 0.1, probabilities }
          );
          const picked = allRuleEntries.filter(([name]) => mask[name]);
          return picked.length > 0 ? picked : ruleEntries;
        })()
      : ruleEntries;

  const ctx = createSdkRuleContext(sdk);
  const state = options.initialState();
  const maxSteps =
    options.maxEpisodes !== undefined
      ? Math.max(1, Math.trunc(options.maxEpisodes * (options.stepCount ?? 200)))
      : Number.POSITIVE_INFINITY;

  const applicablePool = (
    entries: ReadonlyArray<readonly [string, WorkloadRule<S>]>
  ): ReadonlyArray<readonly [number, readonly [string, WorkloadRule<S>]]> => {
    const out: Array<readonly [number, readonly [string, WorkloadRule<S>]]> = [];
    for (const entry of entries) {
      const rule = entry[1];
      if (!rule.when || rule.when(state)) {
        out.push([rule.weight ?? 1, entry] as const);
      }
    }
    return out;
  };

  const activeRuleNames = new Set(activeRuleEntries.map(([name]) => name));
  let step = 0;
  let consecutiveRejects = 0;
  const maxConsecutiveRejects = Math.max(64, activeRuleEntries.length * 16);

  while (step < maxSteps) {
    let pool =
      consecutiveRejects >= maxConsecutiveRejects
        ? applicablePool(ruleEntries)
        : applicablePool(activeRuleEntries);
    if (pool.length === 0) {
      pool = applicablePool(ruleEntries);
    }
    if (pool.length === 0) {
      break;
    }
    const [ruleName, rule] = sdk.drawWeighted(pool);
    try {
      if (engine === "swarm" && !activeRuleNames.has(ruleName)) {
        activeRuleNames.add(ruleName);
        sdk.explore("swarm_feature_on", ruleName);
      }
      sdk.op(ruleName);
      await rule.apply(ctx, state);
      consecutiveRejects = 0;
    } catch (err) {
      if (err instanceof AssumeRejectedError) {
        consecutiveRejects += 1;
        if (consecutiveRejects > maxConsecutiveRejects * 2) {
          break;
        }
        continue;
      }
      throw err;
    }
    step += 1;
    for (const [invName, inv] of invariantEntries) {
      if (inv.alwaysCheck || step % 5 === 0) {
        try {
          await inv.check(ctx, state);
        } catch (err) {
          sdk.always(invName, false, err instanceof Error ? err.message : String(err));
          if (options.rethrowInvariantErrors) {
            throw err;
          }
        }
      }
    }
  }
}

export function createSdk(options: SdkOptions = {}): SavescumSdk {
  const transport = createTransport(options);
  const choices = createChoiceGenerators(transport.randomU32);

  const seenReachable = new Set<string>();
  const seenExplore = new Set<string>();
  const seenCov = new Set<string>();
  const seenAlwaysOk = new Set<string>();
  const seenSometimes = new Set<string>();
  const localMaxima = new Map<string, bigint>();
  const localMinima = new Map<string, bigint>();
  const localLteMargin = new Map<string, bigint>();
  const localGteMargin = new Map<string, bigint>();

  function setupComplete(): void {
    if (!transport.isActive()) {
      return;
    }
    transport.emitLine("sdk setup_complete", true);
  }

  function always(
    id: string,
    ok: boolean,
    detail?: AssertionDetail,
    options?: AssertionOptionInput
  ): void {
    if (!transport.isActive()) {
      return;
    }
    const cleanId = sanitizeToken(id);
    if (!ok) {
      transport.emitLine(
        `sdk always id=${cleanId} ok=false${formatSignatureSuffix(options)}${formatDetailSuffix(detail)}`,
        true
      );
      return;
    }
    if (!seenAlwaysOk.has(cleanId)) {
      seenAlwaysOk.add(cleanId);
      transport.emitLine(`sdk always id=${cleanId} ok=true`);
    }
  }

  function emitBoundAssertion(
    kind: "always_lte" | "always_gte",
    id: string,
    left: number,
    right: number,
    margins: Map<string, bigint>,
    detail?: AssertionDetail,
    options?: AssertionOptionInput
  ): void {
    if (!transport.isActive()) {
      return;
    }
    const cleanId = sanitizeToken(id);
    const sigSuffix = formatSignatureSuffix(options);
    if (!Number.isFinite(left) || !Number.isFinite(right)) {
      const nonFiniteDetail =
        detail === undefined ? `non_finite_left_${left}_right_${right}` : detail;
      transport.emitLine(
        `sdk always id=${cleanId} ok=false${sigSuffix}${formatDetailSuffix(nonFiniteDetail)}`,
        true
      );
      return;
    }
    const rawLhs = Math.trunc(left);
    const rawRhs = Math.trunc(right);
    const violated = kind === "always_lte" ? rawLhs > rawRhs : rawLhs < rawRhs;
    const lhs = toWireI64(rawLhs);
    const rhs = toWireI64(rawRhs);
    if (violated) {
      const wireViolated = kind === "always_lte" ? lhs > rhs : lhs < rhs;
      if (wireViolated) {
        transport.emitLine(
          `sdk ${kind} id=${cleanId} left=${lhs} right=${rhs}${sigSuffix}${formatDetailSuffix(detail)}`,
          true
        );
      } else {
        const overflowDetail =
          detail === undefined ? `i64_overflow_left_${rawLhs}_right_${rawRhs}` : detail;
        transport.emitLine(
          `sdk always id=${cleanId} ok=false${sigSuffix}${formatDetailSuffix(overflowDetail)}`,
          true
        );
      }
      return;
    }
    const margin = kind === "always_lte" ? lhs - rhs : rhs - lhs;
    const prev = margins.get(cleanId);
    if (prev === undefined || margin > prev) {
      margins.set(cleanId, margin);
      transport.emitLine(`sdk ${kind} id=${cleanId} left=${lhs} right=${rhs}`);
    }
  }

  function alwaysLte(
    id: string,
    left: number,
    right: number,
    detail?: AssertionDetail,
    options?: AssertionOptionInput
  ): void {
    emitBoundAssertion("always_lte", id, left, right, localLteMargin, detail, options);
  }

  function alwaysGte(
    id: string,
    left: number,
    right: number,
    detail?: AssertionDetail,
    options?: AssertionOptionInput
  ): void {
    emitBoundAssertion("always_gte", id, left, right, localGteMargin, detail, options);
  }

  function sometimes(id: string, ok: boolean): void {
    if (!transport.isActive()) {
      return;
    }
    const cleanId = sanitizeToken(id);
    const key = `${cleanId}:${ok ? "1" : "0"}`;
    if (!seenSometimes.has(key)) {
      seenSometimes.add(key);
      transport.emitLine(`sdk sometimes id=${cleanId} ok=${ok ? "true" : "false"}`);
    }
  }

  function reachable(id: string): void {
    if (!transport.isActive()) {
      return;
    }
    const cleanId = sanitizeToken(id);
    if (!seenReachable.has(cleanId)) {
      seenReachable.add(cleanId);
      transport.emitLine(`sdk reachable id=${cleanId}`);
    }
  }

  function explore(id: string, key: string): void {
    if (!transport.isActive()) {
      return;
    }
    const cleanId = sanitizeToken(id);
    const cleanKey = sanitizeToken(key);
    const composite = `${cleanId}=${cleanKey}`;
    if (!seenExplore.has(composite)) {
      seenExplore.add(composite);
      transport.emitLine(`sdk explore id=${cleanId} key=${cleanKey}`);
    }
  }

  function maximize(id: string, value: number): void {
    if (!transport.isActive() || !Number.isFinite(value)) {
      return;
    }
    const cleanId = sanitizeToken(id);
    const intVal = toWireI64(value);
    const prev = localMaxima.get(cleanId);
    if (prev === undefined || intVal > prev) {
      localMaxima.set(cleanId, intVal);
      transport.emitLine(`sdk maximize id=${cleanId} value=${intVal}`);
    }
  }

  function minimize(id: string, value: number): void {
    if (!transport.isActive() || !Number.isFinite(value)) {
      return;
    }
    const cleanId = sanitizeToken(id);
    const intVal = toWireI64(value);
    const prev = localMinima.get(cleanId);
    if (prev === undefined || intVal < prev) {
      localMinima.set(cleanId, intVal);
      transport.emitLine(`sdk minimize id=${cleanId} value=${intVal}`);
    }
  }

  function cov(edge: string): void {
    if (!transport.isActive()) {
      return;
    }
    const cleanEdge = sanitizeToken(edge);
    if (!seenCov.has(cleanEdge)) {
      seenCov.add(cleanEdge);
      transport.emitLine(`sdk cov edge=${cleanEdge}`);
    }
  }

  function op(name: string, detail?: AssertionDetail): void {
    if (!transport.isActive()) {
      return;
    }
    const cleanName = sanitizeToken(name);
    transport.emitLine(`sdk op name=${cleanName}${formatDetailSuffix(detail)}`);
  }

  function hostConfig(): Record<string, string> {
    return transport.readHostConfig();
  }

  function reportSwarmFeatures(
    enabled: readonly string[],
    omitted: readonly string[],
    telemetryId = "workload_swarm"
  ): void {
    const cleanEnabled = [...new Set(enabled.map(sanitizeToken))].sort();
    const cleanOmitted = [...new Set(omitted.map(sanitizeToken))].sort();
    const summaryKey = cleanEnabled.length > 0 ? cleanEnabled.join("+") : "none";
    explore(telemetryId, summaryKey);
    for (const feature of cleanEnabled) {
      explore("swarm_feature_on", feature);
    }
    for (const feature of cleanOmitted) {
      explore("swarm_feature_off", feature);
    }
  }

  function swarmProfile(featureCount: number, minActive = 1): boolean[] {
    const mask = choices.swarmProfile(featureCount, minActive);
    if (mask.length > 0) {
      const enabled: string[] = [];
      const omitted: string[] = [];
      for (let i = 0; i < mask.length; i++) {
        const label = `f${i}`;
        if (mask[i]) {
          enabled.push(label);
        } else {
          omitted.push(label);
        }
      }
      reportSwarmFeatures(enabled, omitted);
    }
    return mask;
  }

  function swarmFeatures<T extends string>(
    features: readonly T[],
    options: SwarmFeaturesOptions = {}
  ): Record<T, boolean> {
    const mask = choices.swarmFeaturesMask(features, options);
    const { disabled, enabled: enabledOverride } = readFeatureOverrides(transport.readHostConfig());
    const result = {} as Record<T, boolean>;
    const enabled: string[] = [];
    const omitted: string[] = [];
    for (let i = 0; i < features.length; i++) {
      const name = features[i]!;
      const cleanName = sanitizeToken(name);
      let active = mask[i] ?? false;
      if (enabledOverride.size > 0) {
        active = enabledOverride.has(name) || enabledOverride.has(cleanName);
      }
      if (disabled.has(name) || disabled.has(cleanName)) {
        active = false;
      }
      result[name] = active;
      if (active) {
        enabled.push(name);
      } else {
        omitted.push(name);
      }
    }
    if (features.length > 0) {
      reportSwarmFeatures(enabled, omitted, options.telemetryId ?? "workload_swarm");
    }
    return result;
  }

  function isScopedTransientError(err: unknown, options: ScopedErrorOptions): boolean {
    const obj = typeof err === "object" && err !== null ? (err as Record<string, unknown>) : null;
    const code = obj?.code;
    const rawMsg =
      (typeof obj?.details === "string" && obj.details) ||
      (typeof obj?.message === "string" && obj.message) ||
      String(err ?? "");
    const lowerMsg = rawMsg.toLowerCase();

    if (code !== undefined && options.baseCodes && options.baseCodes.includes(code as number | string)) {
      return true;
    }
    if (options.basePatterns && options.basePatterns.some((p) => lowerMsg.includes(p.toLowerCase()))) {
      return true;
    }
    if (options.scoped) {
      for (const rule of options.scoped) {
        if (!rule.when) {
          continue;
        }
        if (code !== undefined && rule.codes && rule.codes.includes(code as number | string)) {
          return true;
        }
        if (rule.patterns.some((p) => lowerMsg.includes(p.toLowerCase()))) {
          return true;
        }
      }
    }
    return false;
  }

  async function eventuallyWithin(
    id: string,
    timeoutMs: number,
    probe: () => boolean | Promise<boolean>,
    options: EventuallyWithinOptions = {}
  ): Promise<boolean> {
    const budgetMs = Math.max(0, Math.trunc(timeoutMs));
    const pollMs = Math.max(1, Math.trunc(options.pollIntervalMs ?? 25));
    const startedAt = Date.now();
    let attempts = 0;

    while (true) {
      attempts += 1;
      if (await probe()) {
        always(id, true);
        return true;
      }
      const elapsedMs = Date.now() - startedAt;
      if (elapsedMs >= budgetMs) {
        const failureDetail: Record<string, unknown> =
          typeof options.detail === "object" && options.detail !== null
            ? { ...options.detail, timeoutMs: budgetMs, elapsedMs, attempts }
            : typeof options.detail === "string" && options.detail.length > 0
              ? { message: options.detail, timeoutMs: budgetMs, elapsedMs, attempts }
              : { timeoutMs: budgetMs, elapsedMs, attempts };
        always(
          id,
          false,
          failureDetail,
          options.signature !== undefined ? { signature: options.signature } : undefined
        );
        return false;
      }
      const remaining = budgetMs - elapsedMs;
      await new Promise<void>((resolve) => setTimeout(resolve, Math.min(pollMs, remaining)));
    }
  }

  const sdkInstance: SavescumSdk = {
    isActive: transport.isActive,
    flush: transport.flush,
    close: transport.close,
    randomU32: transport.randomU32,
    randomInt: choices.randomInt,
    randomChoice: choices.randomChoice,
    drawBool: choices.drawBool,
    drawInt: choices.drawInt,
    drawBoundaryInt: choices.drawBoundaryInt,
    drawFloat: choices.drawFloat,
    drawAmount: choices.drawAmount,
    drawString: choices.drawString,
    drawKeyPath: choices.drawKeyPath,
    drawChoice: choices.drawChoice,
    drawWeighted: choices.drawWeighted,
    drawArray: choices.drawArray,
    eventuallyWithin,
    isScopedTransientError,
    swarmProfile,
    swarmFeatures,
    reportSwarmFeatures,
    workloadEngine: (defaultEngine?: WorkloadEngine): WorkloadEngine =>
      resolveWorkloadEngine(defaultEngine),
    prepareWorkload: (opts?: PrepareWorkloadOptions): Promise<PreparedWorkload> =>
      prepareWorkloadForSdk(sdkInstance, opts),
    runWorkload: <S>(opts: RunWorkloadOptions<S>): Promise<void> =>
      runWorkloadForSdk(sdkInstance, opts),
    setupComplete,
    always,
    alwaysLte,
    alwaysGte,
    sometimes,
    reachable,
    explore,
    maximize,
    minimize,
    cov,
    op,
    hostConfig,
  };
  return sdkInstance;
}

const defaultSdk = createSdk();

export function isActive(): boolean {
  return defaultSdk.isActive();
}

export async function flush(): Promise<void> {
  await defaultSdk.flush();
}

export function close(): void {
  defaultSdk.close();
}

export function randomU32(): number {
  return defaultSdk.randomU32();
}

export function randomInt(maxExclusive: number): number {
  return defaultSdk.randomInt(maxExclusive);
}

export function randomChoice<T>(items: readonly T[]): T {
  return defaultSdk.randomChoice(items);
}

export function drawBool(trueProbability?: number): boolean {
  return defaultSdk.drawBool(trueProbability);
}

export function drawInt(min: number, max: number): number {
  return defaultSdk.drawInt(min, max);
}

export function drawBoundaryInt(
  min: number,
  max: number,
  options?: DrawBoundaryIntOptions
): number {
  return defaultSdk.drawBoundaryInt(min, max, options);
}

export function drawFloat(options?: DrawFloatOptions): number {
  return defaultSdk.drawFloat(options);
}

export function drawAmount(options?: DrawAmountOptions & { allowStrings?: false }): number;
export function drawAmount(options: DrawAmountOptions & { allowStrings: true }): number | string;
export function drawAmount(options?: DrawAmountOptions): number | string {
  return defaultSdk.drawAmount(options);
}

export function drawString(options?: DrawStringOptions): string {
  return defaultSdk.drawString(options);
}

export function drawKeyPath(options?: DrawKeyPathOptions): string {
  return defaultSdk.drawKeyPath(options);
}

export function drawChoice<T>(items: readonly T[]): T {
  return defaultSdk.drawChoice(items);
}

export function drawWeighted<T>(entries: ReadonlyArray<readonly [weight: number, value: T]>): T {
  return defaultSdk.drawWeighted(entries);
}

export function drawArray<T>(drawItem: () => T, options?: DrawArrayOptions): T[] {
  return defaultSdk.drawArray(drawItem, options);
}

export async function eventuallyWithin(
  id: string,
  timeoutMs: number,
  probe: () => boolean | Promise<boolean>,
  options?: EventuallyWithinOptions
): Promise<boolean> {
  return defaultSdk.eventuallyWithin(id, timeoutMs, probe, options);
}

export function isScopedTransientError(err: unknown, options: ScopedErrorOptions): boolean {
  return defaultSdk.isScopedTransientError(err, options);
}

export function swarmProfile(featureCount: number, minActive?: number): boolean[] {
  return defaultSdk.swarmProfile(featureCount, minActive);
}

export function swarmFeatures<T extends string>(
  features: readonly T[],
  options?: SwarmFeaturesOptions
): Record<T, boolean> {
  return defaultSdk.swarmFeatures(features, options);
}

export function reportSwarmFeatures(
  enabled: readonly string[],
  omitted: readonly string[],
  telemetryId?: string
): void {
  defaultSdk.reportSwarmFeatures(enabled, omitted, telemetryId);
}

export function workloadEngine(defaultEngine?: WorkloadEngine): WorkloadEngine {
  return defaultSdk.workloadEngine(defaultEngine);
}

export async function prepareWorkload(options?: PrepareWorkloadOptions): Promise<PreparedWorkload> {
  return defaultSdk.prepareWorkload(options);
}

export async function runWorkload<S>(options: RunWorkloadOptions<S>): Promise<void> {
  return defaultSdk.runWorkload(options);
}

export function setupComplete(): void {
  defaultSdk.setupComplete();
}

export function always(
  id: string,
  ok: boolean,
  detail?: AssertionDetail,
  options?: AssertionOptionInput
): void {
  defaultSdk.always(id, ok, detail, options);
}

export function alwaysLte(
  id: string,
  left: number,
  right: number,
  detail?: AssertionDetail,
  options?: AssertionOptionInput
): void {
  defaultSdk.alwaysLte(id, left, right, detail, options);
}

export function alwaysGte(
  id: string,
  left: number,
  right: number,
  detail?: AssertionDetail,
  options?: AssertionOptionInput
): void {
  defaultSdk.alwaysGte(id, left, right, detail, options);
}

export function sometimes(id: string, ok: boolean): void {
  defaultSdk.sometimes(id, ok);
}

export function reachable(id: string): void {
  defaultSdk.reachable(id);
}

export function explore(id: string, key: string): void {
  defaultSdk.explore(id, key);
}

export function maximize(id: string, value: number): void {
  defaultSdk.maximize(id, value);
}

export function minimize(id: string, value: number): void {
  defaultSdk.minimize(id, value);
}

export function cov(edge: string): void {
  defaultSdk.cov(edge);
}

export function op(name: string, detail?: AssertionDetail): void {
  defaultSdk.op(name, detail);
}

export function hostConfig(): Record<string, string> {
  return defaultSdk.hostConfig();
}
