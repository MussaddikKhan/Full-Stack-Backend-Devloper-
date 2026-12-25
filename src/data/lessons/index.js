import java_runtime from "./java/runtime.js";
import java_values from "./java/values.js";
import java_objects from "./java/objects.js";
import java_polymorphism from "./java/polymorphism.js";
import java_strings from "./java/strings.js";
import java_collections from "./java/collections.js";
import java_hashing from "./java/hashing.js";
import java_generics from "./java/generics.js";
import java_errors from "./java/errors.js";
import java_lambdas from "./java/lambdas.js";
import java_streams from "./java/streams.js";
import java_memory from "./java/memory.js";
import java_threads from "./java/threads.js";
import java_races from "./java/races.js";
import java_locks from "./java/locks.js";
import java_async from "./java/async.js";
import java_io from "./java/io.js";
import java_modern from "./java/modern.js";
import spring_container from "./spring/container.js";
import spring_http from "./spring/http.js";
import spring_security from "./spring/security.js";
import spring_reliability from "./spring/reliability.js";
import spring_workshop from "./spring/workshop.js";
import jpa_mapping from "./jpa/mapping.js";
import jpa_relations from "./jpa/relations.js";
import jpa_fetching from "./jpa/fetching.js";
import jpa_transactions from "./jpa/transactions.js";
import sql_tables from "./sql/tables.js";
import sql_joins from "./sql/joins.js";
import sql_reports from "./sql/reports.js";
import sql_indexes from "./sql/indexes.js";
import lld_modeling from "./lld/modeling.js";
import lld_patterns from "./lld/patterns.js";
import lld_design from "./lld/design.js";
import lld_distributed from "./lld/distributed.js";
import ai_models from "./ai/models.js";
import ai_chat from "./ai/chat.js";
import ai_retrieval from "./ai/retrieval.js";
import ai_tools from "./ai/tools.js";
export const lessons = [
  java_runtime,
  java_values,
  java_objects,
  java_polymorphism,
  java_strings,
  java_collections,
  java_hashing,
  java_generics,
  java_errors,
  java_lambdas,
  java_streams,
  java_memory,
  java_threads,
  java_races,
  java_locks,
  java_async,
  java_io,
  java_modern,
  spring_container,
  spring_http,
  spring_security,
  spring_reliability,
  spring_workshop,
  jpa_mapping,
  jpa_relations,
  jpa_fetching,
  jpa_transactions,
  sql_tables,
  sql_joins,
  sql_reports,
  sql_indexes,
  lld_modeling,
  lld_patterns,
  lld_design,
  lld_distributed,
  ai_models,
  ai_chat,
  ai_retrieval,
  ai_tools,
];
export const chaptersFor = (id) =>
  lessons.filter((lesson) => lesson.topic === id);
