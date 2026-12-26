import wiring from "./wiring.js";
import container from "./container.js";
import registration from "./registration.js";
import candidates from "./candidates.js";
import lifecycle_hooks from "./lifecycle-hooks.js";
import scopes from "./scopes.js";
import spring_proxy from "./spring-proxy.js";
import boot_start from "./boot-start.js";
import profiles from "./profiles.js";
import settings from "./settings.js";
import mvc_pipeline from "./mvc-pipeline.js";
import http from "./http.js";
import http_contract from "./http-contract.js";
import advice from "./advice.js";
import test_boundary from "./test-boundary.js";
import workshop from "./workshop.js";
import caching from "./caching.js";
import async_jobs from "./async-jobs.js";
import reliability from "./reliability.js";
import filter_chain from "./filter-chain.js";
import passwords from "./passwords.js";
import method_access from "./method-access.js";
import csrf from "./csrf.js";
import cors_policy from "./cors-policy.js";
import token_policy from "./token-policy.js";
import security from "./security.js";

export const springRoadmap = [
  wiring,
  container,
  registration,
  candidates,
  lifecycle_hooks,
  scopes,
  spring_proxy,
  boot_start,
  profiles,
  settings,
  mvc_pipeline,
  http,
  http_contract,
  advice,
  test_boundary,
  workshop,
  caching,
  async_jobs,
  reliability,
  filter_chain,
  passwords,
  method_access,
  csrf,
  cors_policy,
  token_policy,
  security,
];
