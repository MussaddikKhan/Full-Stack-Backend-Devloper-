import { byId } from "./catalog.js";

function track(id, name, description, ids) {
  return {
    id,
    name,
    description,
    questions: ids.split(" ").map((id) => byId.get(id)),
  };
}
export const companies = [
  track(
    "google",
    "Google",
    "Compare prices under a deadline and reason about concurrency.",
    "intro futures concurrent price-service parallel composite policy-bot migration",
  ),
  track(
    "amazon",
    "Amazon",
    "Design chef bookings, recover payments and handle repeat requests.",
    "intern booking state lock transfer-api outbox notify-service testcase",
  ),
  track(
    "microsoft",
    "Microsoft",
    "Explain service contracts and design a library checkout.",
    "library contract liskov loan-service version etag testing support-agent",
  ),
  track(
    "meta",
    "Meta",
    "Handle busy feeds, duplicate writes and slow data access.",
    "intro cursor nplus pages catalog-api upsert redis health",
  ),
  track(
    "apple",
    "Apple",
    "Model money carefully and keep concurrent operations correct.",
    "wallet money valueobject increment deadlock partial ledger parking",
  ),
  track(
    "netflix",
    "Netflix",
    "Handle partial failures, load spikes and delayed events.",
    "micro sync retry queue price-service kafka notify-service readiness",
  ),
  track(
    "infosys",
    "Infosys",
    "Practise a project introduction, Java, Hibernate, HTTP and SQL.",
    "intro intern library lambda hash iterator provider having methods rest migration",
  ),
];
export const exams = [
  track(
    "fa",
    "Infosys FA",
    "Java and SQL foundations, output questions and practical reasoning.",
    "jvm encapsulation dispatch overload pass static string pool final lists exceptions streams keys left having second",
  ),
  track(
    "internal",
    "Internal Java",
    "Collections, exceptions, method dispatch and Java 17 features.",
    "contract boxing key iterator duplicate ordering generics pecs suppressed optional record sealed visibility executor futures",
  ),
  track(
    "code",
    "Java coding round",
    "Explain the result, find a bug and choose a safer implementation.",
    "pass pool string concat money duplicate flatmap concurrent parallel leak import",
  ),
  track(
    "database",
    "SQL assessment",
    "Write each query from memory and check ties and nulls.",
    "leftfilter having second rank latest balance exists duplicates fanout lag plan upsert",
  ),
  track(
    "backend",
    "Spring & JPA",
    "Trace a request from validation to a database transaction.",
    "boot missing request validation jwt owner binding securitychain provider relation lazy dirty selfcall version loan-service",
  ),
  track(
    "viva",
    "Project viva",
    "Practise follow-ups about your internship, wallet and library.",
    "intro intern refactor wallet library incident ai-experience transfer-api catalog-api",
  ),
];
