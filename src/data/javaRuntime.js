export const h2File = "h2-2.3.232.jar";
export const h2Url =
  "https://repo.maven.apache.org/maven2/com/h2database/h2/2.3.232/" + h2File;

// Keep the reader, archive instructions and example verifier in agreement.
export function javaRuntime(lesson, file) {
  const driver = lesson.driver === "h2" ? h2File : null;
  return {
    jdk: lesson.jdk ?? 17,
    driver,
    command: ["java", ...(driver ? ["--class-path", driver] : []), file].join(
      " ",
    ),
  };
}
