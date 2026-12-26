export default {
  id: "value-mapping",
  topic: "jpa",
  group: "JPA fundamentals",
  name: "Enums & AttributeConverter",
  title: "How do you rename an enum without changing old records?",
  lab: "PersistenceTest#stableCode",
  drills: [
    {
      id: "value-mapping-1",
      section: "Enums & AttributeConverter",
      title: "What are the two type parameters of AttributeConverter?",
      answer:
        "The first is the Java attribute type. The second is the database-facing Java type used for the column.",
      followUp: "What are they in the lab?",
      reply:
        "Category is the domain value and String is the column representation.",
    },
    {
      id: "value-mapping-2",
      section: "Enums & AttributeConverter",
      title: "What if another system starts sending a new code?",
      answer:
        "Define an explicit policy. Reject and quarantine an unknown code or support a deliberate unknown state if business rules allow it.",
      followUp: "Why avoid a default known category?",
      reply:
        "It quietly changes meaning and can grant incorrect borrowing privileges.",
      scenario: true,
    },
    {
      id: "value-mapping-3",
      section: "Enums & AttributeConverter",
      title: "When should I choose EnumType.STRING instead?",
      answer:
        "When the Java constant names are accepted as stable database values and no separate code system is required. This keeps mapping simple.",
      followUp: "Is a rename automatically safe?",
      reply:
        "No. Existing rows still contain the old name until a compatible migration handles it.",
    },
  ],
  related: ["enum", "value", "inheritance"],
  check: [
    "Which assertion detects an incorrect stored code even if the reverse conversion hides the mistake?",
    2,
    [
      "Compare the same managed instance twice",
      "That never examines the column.",
    ],
    [
      "Verify only the reloaded enum",
      "Both directions can share the same error.",
    ],
    [
      "Read category_code through SQL and compare with G",
      "The assertion checks the external data contract directly.",
    ],
  ],
  body: `The library stores GENERAL as the number zero and REFERENCE as one. A release puts RESERVED at the top of the Java enum. Old rows suddenly appear to describe the wrong category. No database UPDATE ran. The meaning of the stored position changed.

## Choose what should stay stable

| Mapping | Example stored value | What can break |
| --- | --- | --- |
| Enum ordinal | 0 | Reordering or inserting constants |
| Enum string | GENERAL | Renaming a constant without migrating data |
| Explicit code | G | Reusing or changing a published code |

String mapping is often enough. Here another system already sends G and R, so the database contract needs codes independent of Java names. A JPA AttributeConverter translates between the entity value and the relational value.

~~~unpack
class CategoryCode implements AttributeConverter<Category, String>
CategoryCode|Application class|Contains the mapping rule in one place.
AttributeConverter|JPA interface|Requires conversion to a database column and back to an entity attribute.
<Category, String>|Type parameters|The entity holds a Category. JDBC works with a String column for this mapping.
~~~

## Follow both directions

~~~sequence
Write|GENERAL → G|convertToDatabaseColumn receives the enum and returns its agreed code.
Read|G → GENERAL|convertToEntityAttribute translates the stored code back into a domain value.
Bad data|X → error|This application treats an unknown code as invalid. It never silently labels it GENERAL.
~~~

~~~java
@Convert(converter = CategoryCode.class)
@Column(name = "category_code", length = 1)
Category category = Category.GENERAL;
~~~

Use the converter for this attribute without also declaring \`@Enumerated\`. Decide whether null is legal and handle it explicitly in both directions. \`autoApply\` on a converter can affect many attributes of the same type, so use it only if the mapping really is universal.

## Verify the column, not just the round trip

Two wrong conversions can cancel each other out. Imagine GENERAL writes R and R maps back to GENERAL. A Java round trip passes, but the external system reads the wrong category. The lab runs a native SQL query for the physical code, then a fresh entity lookup for the Java value. It checks an unknown code separately.

> Agar dono methods ek hi galti ulte direction mein kar rahe hain, toh Java ka round trip pass ho jayega. Isliye table mein actual G bhi check karo.

## Why two G values failed our first test

The first run of this lab printed an unusual assertion failure. Both displayed values were G. The expected Java type was String and the result was Character. The native query had inferred a Java type for a one-character column. A String and a Character do not compare equal even when their printed forms match.

Inspect the runtime type with \`raw.getClass().getName()\`. In the corrected Hibernate query we supply \`String.class\` as the result type. Now the assertion checks both the expected type and the actual stored code. Changing the enum mapping would have addressed the wrong problem.

## Plan a migration that survives mixed versions

Inventory existing values and decide the explicit mapping for each. A rolling deployment can have old and new readers active together. Introduce compatible reading or an additional column, backfill, verify counts and move writers only after readers can handle the new representation. Avoid changing the meaning of an old code in place. For a value containing several fields, such as a postal address, consider an embeddable mapping instead of compressing everything into one string.`,
};
