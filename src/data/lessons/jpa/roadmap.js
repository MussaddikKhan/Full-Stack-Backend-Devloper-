import mapping from "./mapping.js";
import value_mapping from "./value-mapping.js";
import managed from "./managed.js";
import sync_state from "./sync-state.js";
import relations from "./relations.js";
import orphans from "./orphans.js";
import repository_query from "./repository-query.js";
import transactions from "./transactions.js";
import tx_boundary from "./tx-boundary.js";
import optimistic_lock from "./optimistic-lock.js";
import fetching from "./fetching.js";
import lazy_boundary from "./lazy-boundary.js";
import query_count from "./query-count.js";
import page_fetch from "./page-fetch.js";
import bulk_state from "./bulk-state.js";

export const jpaRoadmap = [
  mapping,
  value_mapping,
  managed,
  sync_state,
  relations,
  orphans,
  repository_query,
  transactions,
  tx_boundary,
  optimistic_lock,
  fetching,
  lazy_boundary,
  query_count,
  page_fetch,
  bulk_state,
];
