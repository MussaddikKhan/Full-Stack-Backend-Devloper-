import { javaRoadmap } from "./java/roadmap.js";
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
  ...javaRoadmap,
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
