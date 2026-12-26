/**
 * Small structured (JSON) logger with zero runtime dependencies.
 *
 * Keep it that way: do not add npm dependencies to anything under
 * `lib/logger/`. Destination-specific code (forwarding errors to an alerting
 * service, say) belongs in the caller that registers a sink with
 * `addLogSink`, never in here.
 */

export { Logger, createLogger } from './logger';
export {
  addLogSink,
  removeLogSink,
  clearLogSinks,
  type LogSink,
} from './sinks';
export { PerformanceTimer, startTimer } from './timer';
export { serializeError } from './serialize-error';
export {
  type LogLevel,
  type LogEntry,
  type SerializedError,
  type BaselineContext,
  type Bindings,
  type LoggerOptions,
} from './types';
