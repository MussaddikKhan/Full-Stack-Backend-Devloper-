import { javaRoadmap } from "./java/roadmap.js";
import { springRoadmap } from "./spring/roadmap.js";
import { jpaRoadmap } from "./jpa/roadmap.js";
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
  ...springRoadmap,
  ...jpaRoadmap,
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
