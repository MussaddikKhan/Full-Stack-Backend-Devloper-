export const annotations = {
  "@ComponentScan":
    "Ask Spring to look through selected packages for classes to register as beans.",
  "@SpringBootConfiguration":
    "Marks the main configuration class of a Spring Boot application.",
  "@EnableAutoConfiguration":
    "Let Boot consider built-in configurations and use those whose conditions match this application.",
  "@Validated":
    "On this configuration properties class, request validation of the bound values at startup.",
  "@NotNull":
    "Require a value to be present. Zero is a value, so this rule alone does not reject it.",
  "@Positive":
    "Require a number greater than zero if supplied. Pair with @NotNull when omission is invalid too.",
  "@CachePut":
    "Run the method and put its result under the chosen cache key after a successful call.",
  "@CacheEvict":
    "Remove entries from the selected cache so later reads can load new data.",
  "@EnableAsync":
    "Enable Spring's handling of annotated asynchronous methods on managed components.",
  "@Query":
    "Declare the query for a Spring Data repository method. By default in Spring Data JPA it uses entity and attribute names.",
  "@JoinColumn":
    "Name a database column used to connect two records, such as student_id on a loan.",
  "@Enumerated":
    "Choose how a Java enum is represented in storage, for example by name or ordinal position.",
  "@Controller":
    "A Spring web component. Its methods can return a view name for HTML or use response body handling.",
  "@ResponseBody":
    "Write the returned value through a message converter into the HTTP response body.",
  "@PathVariable":
    "Read a value embedded in the route, such as 42 in /copies/42.",
  "@RequestParam":
    "Bind a request parameter such as page=2 to a method argument.",
  "@Valid":
    "Ask for validation of the annotated object where validation is enabled.",
  "@NotBlank": "Require text containing at least one non-whitespace character.",
  "@Id": "Mark the primary key field or property that identifies an entity.",
  "@GeneratedValue":
    "Request a generated primary key using the chosen generation strategy.",
  "@Modifying":
    "Tell Spring Data JPA to execute a declared query as a change to data, for example an UPDATE.",
  "@ExceptionHandler":
    "Choose a method to handle matching exceptions during MVC request processing.",
  "@Bean":
    "Register the return value of a configuration method as a managed object. Its parameters can request other beans.",
  "@Component":
    "Mark an application class as a candidate for component scanning.",
  "@Service":
    "A Spring component whose name signals that it holds application behavior.",
  "@Repository":
    "Mark a persistence component. It can participate in Spring’s configured persistence exception translation.",
  "@Configuration":
    "A class that declares bean definitions. The container reads these recipes while preparing its context.",
  "@Autowired":
    "Ask the container to resolve a dependency. A single constructor on a managed class normally needs no annotation.",
  "@Primary":
    "Prefer this eligible bean when a single dependency needs a default choice.",
  "@Qualifier":
    "Narrow the candidates for one dependency, for example to the catalog used for archived books.",
  "@PostConstruct":
    "Run an initialization callback after dependencies are populated.",
  "@PreDestroy":
    "Run a cleanup callback during managed destruction. An abrupt process crash can skip it.",
  "@Transactional":
    "Declare a transaction boundary. In proxy mode, a call must pass through the managed proxy for this method’s transaction advice to apply.",
  "@SpringBootApplication":
    "Combine application configuration, component scanning and Boot auto-configuration at the entry point.",
  "@ConfigurationProperties":
    "Bind related configuration values to one typed Java object.",
  "@EnableConfigurationProperties":
    "Register selected configuration properties classes so Boot can bind their settings.",
  "@Profile": "Limit registration to matching active profiles.",
  "@RestController":
    "An MVC controller whose handler return values normally become HTTP response bodies.",
  "@RestControllerAdvice":
    "Share response handling, including exception-to-HTTP mappings, across applicable controllers.",
  "@RequestBody":
    "Ask MVC to read the request body into the declared Java type through a message converter.",
  "@Cacheable":
    "Check a cache before invoking the target. A hit can supply a result without executing the method.",
  "@Entity": "Mark a class as a persistent entity with a database identity.",
  "@Version":
    "Have the persistence provider track a revision for detecting conflicting updates.",
  "@ManyToOne":
    "Many instances of this entity can refer to the same target, such as many volumes belonging to one shelf.",
  "@OneToMany": "One parent can be associated with multiple child entities.",
  "@BatchSize":
    "A Hibernate hint for loading groups of pending entity proxies or collections in fewer round trips.",
  "@PreAuthorize":
    "Evaluate a permission rule before calling a protected managed method.",
  "@EnableMethodSecurity":
    "Activate Spring Security’s method authorization infrastructure, including pre-authorization checks.",
  "@DataJpaTest":
    "Start a focused persistence test with entity mappings and repositories. The test transaction normally rolls back.",
  "@SpringBootTest":
    "Start the Boot application context for a test. This can run without binding an HTTP server port.",
  "@WebMvcTest": "Load MVC-related components for a focused web test.",
};
export const springTypes = {
  SpringApplication:
    "Boot launcher class. Its static run() method starts your application and returns the Spring context.",
  BeanFactoryPostProcessor:
    "An interface for changing bean definitions before Spring creates ordinary application objects from those definitions.",
  NoSuchBeanDefinitionException:
    "Spring could not find a bean matching the name or type requested. Check registration, scanning, profiles and qualifiers.",
  ApplicationRunner:
    "Boot interface for a startup task. Boot calls its run() method after creating the context and before announcing application readiness.",
  FilterChainProxy:
    "Spring Security component that picks the first matching security filter chain for a servlet request.",
  AuthenticationManager:
    "The interface Spring Security asks to authenticate a request using the supplied credentials.",
  UserDetailsService:
    "An interface for looking up the account information needed during username-based login.",
  DaoAuthenticationProvider:
    "A Spring Security provider that checks an account obtained through UserDetailsService and verifies the password with a PasswordEncoder.",
  UnexpectedRollbackException:
    "Spring tried to commit a transaction that had already been marked for rollback. Look earlier in the request for the first failure.",
  JpaRepository:
    "Spring Data JPA interface for repositories. The entity type and ID type determine which objects and keys its methods accept.",
  AnnotationConfigApplicationContext:
    "Spring container class that can read configuration from Java classes. Passing a configuration class to its constructor starts the context.",
  UnsatisfiedDependencyException:
    "A Spring exception raised while creating a bean whose required dependency could not be supplied. Look for the parameter and the underlying cause.",
  NoUniqueBeanDefinitionException:
    "More than one eligible bean remained when Spring needed a single result.",
  ApplicationContext:
    "Spring’s container interface. It manages bean definitions and instances, resources and application events.",
  BeanFactory:
    "Spring’s basic container interface for obtaining and managing beans.",
  BeanPostProcessor:
    "A hook for processing bean instances around initialization. Some processors can supply a proxy.",
  ObjectProvider:
    "A Spring interface for resolving a dependency when it is needed.",
  DispatcherServlet:
    "The central MVC servlet. It coordinates finding a handler, resolving arguments and writing a response.",
  ApplicationContextRunner:
    "A Boot test helper for starting small, independent contexts with different configuration choices.",
  MockMvc:
    "A Spring MVC test tool that sends simulated servlet requests through MVC without a listening network port.",
  ProblemDetail:
    "Spring’s HTTP problem response object. It can carry a status, detail and additional application fields.",
  EntityManager:
    "JPA’s interface for managing entities and queries in a persistence context.",
  SessionFactory:
    "Hibernate’s factory for sessions. The exercise uses it to access provider statistics.",
  AttributeConverter:
    "A JPA interface for translating between a Java attribute and the value stored in its column.",
  LazyInitializationException:
    "Hibernate needed data that was not loaded and could no longer use a session to fetch it.",
  OptimisticLockException:
    "The expected version no longer matched. A transaction tried to change stale state.",
  SecurityFilterChain:
    "A request matcher and the ordered Spring Security filters that apply to a matching request.",
  Authentication:
    "Spring Security’s representation of an authentication request or an authenticated identity and its authorities.",
  PasswordEncoder:
    "Spring Security’s interface for producing a stored password representation and verifying a supplied candidate.",
  SecurityContext:
    "Holds current authentication information that the application can use for access decisions.",
};
export const springTerms = {
  JPA: "Jakarta Persistence, formerly Java Persistence API. It specifies how to map Java objects to stored data and manage them through an EntityManager.",
  JPQL: "Jakarta Persistence Query Language. Its queries describe Java entities and their mapped attributes. The provider translates them for the database.",
  DTO: "Data transfer object. A small shape containing only the values an operation needs to send or receive.",
  ETag: "An HTTP response tag identifying a particular representation. Clients can send it back to check whether their copy is still current.",
  JDBC: "Java Database Connectivity. The Java API for sending SQL to a database through a driver and reading the results.",
  "rollback-only":
    "A transaction marked this way must be undone even if the surrounding Java method reaches its return statement.",
  IoC: "Inversion of control. A framework or caller takes charge of decisions such as constructing and connecting objects.",
  "persistence context":
    "Tracks managed entities. Within one context a particular entity type and ID normally point to the same managed instance.",
  "dirty checking":
    "The provider detects changes to managed state so it can issue the needed updates at synchronization time.",
  "fetch join":
    "A query that also asks the persistence provider to initialize a related entity or collection.",
  principal:
    "The identity represented by an authentication, for example the signed-in member.",
  CSRF: "Cross-site request forgery. An unintended action may use credentials automatically sent by a browser.",
  CORS: "Cross-origin resource sharing. A browser protocol controlling when scripts can use responses from another origin.",
  JWT: "JSON Web Token. A token format that carries claims. Trust requires verification and checks such as issuer, audience and time.",
  MVC: "Model, view, controller. In Spring MVC a central servlet coordinates request handling, conversion and the response.",
  AOP: "Aspect-oriented programming. Apply common behavior such as timing or transaction handling around selected calls.",
};

export const springMethods = {
  "em.find(Book.class, 7L)":
    "Ask this persistence context for Book 7 by primary key. A missing book gives null.",
  "em.refresh(cached)":
    "Overwrite this managed object's local fields with the database state visible to the current transaction.",
  "tickets.getObject()":
    "Ask the provider for a ticket now. The scope of Ticket determines whether this gives a new object.",
  "desk.label(7)":
    "Call the label method on the desk for book 7. The desk looks up the title and formats the result.",
  "desk.catalog()":
    "A method generated by the Desk record. It returns the existing Catalog reference stored when the desk was constructed.",
  "copies.claim(42)":
    "Ask the repository to mark copy 42 unavailable only if it is available. Read the returned row count to see whether the claim succeeded.",
  "encoder.matches()":
    "Ask the selected PasswordEncoder to check a supplied password against its stored representation.",
  "UserDetailsService.loadUserByUsername()":
    "Look up a user by the supplied name through a UserDetailsService implementation. This lookup alone does not verify the password.",
  "em.persist(book)":
    "Make the new book managed by this EntityManager. The method returns void. The INSERT can happen later.",
  "em.merge(book)":
    "Copy the book’s state into a managed entity. Use the reference the method returns.",
  "books.save(book)":
    "Spring Data JPA decides whether to call persist or merge. Keep the returned reference for later work.",
  "books.saveAndFlush(book)":
    "Save the book and request synchronization of pending changes. An enclosing transaction can still roll back.",
  "books.findById(id)":
    "Look up the book by its identifier and return an Optional. No result means the Optional is empty.",
  "books.getReferenceById(id)":
    "Obtain an entity reference by ID. Loading its data and discovering a missing row may happen later.",
  "context.getBean(Desk.class)":
    "Ask this Spring container for the managed Desk. With the default singleton scope, repeat lookups return the same instance.",
  "context.getBean(Catalog.class)":
    "Ask Spring for a Catalog by type. If two candidates qualify and neither wins, this lookup fails.",
  "context.refresh()":
    "Prepare the context, process registered definitions and create ordinary eager singleton beans.",
  "context.close()":
    "Shut down this context and run cleanup for managed singletons.",
  "provider.getObject()":
    "Resolve the dependency now. A prototype definition normally creates a new object at each call.",
  "em.merge(original)":
    "Copy persistent state into a managed entity and return it. Continue editing the returned reference.",
  "em.contains(original)":
    "Ask whether this exact Java object is currently managed by this EntityManager.",
  "em.find(Shelf.class, id)":
    "Find a Shelf by primary key. The persistence context can supply an already managed object.",
  "em.flush()":
    "Synchronize pending changes with the database inside the transaction. A later rollback can still undo the writes.",
  "em.clear()":
    "Detach every entity from this context. Changes that were never flushed can be lost.",
  "em.refresh(managed)":
    "Read the visible database state into this managed entity. This overwrites local edits.",
  "encoder.matches(candidate, stored)":
    "Check a supplied password against its stored encoded representation. Spring returns a boolean.",
  "csrf()":
    "In a MockMvc test this helper supplies a valid CSRF token for the simulated request.",
  "user()":
    "In these MockMvc examples the user helper supplies an identity for the request. It skips the real sign-in process.",
};
