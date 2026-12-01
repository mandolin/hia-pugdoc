/**
 * @lang zh-CN Pug JSON 配置要求的精确版本。
 * @lang en Exact version required by the Pug JSON configuration.
 */
export const PUGDOC_CONFIG_SCHEMA_VERSION = "0.1.0-draft";
/**
 * @lang zh-CN Pug 配置 schema 标识，配置声明 $schema 时必须匹配。
 * @lang en Identifier of the Pug configuration schema. An explicit $schema must match it.
 */
export const PUGDOC_CONFIG_SCHEMA_ID = "https://mandolin.github.io/HIA-Documentation/schemas/pugdoc-config-0.1.0-draft.schema.json";

const relativePath = {
  type: "string",
  minLength: 1,
  not: {
    anyOf: [
      { pattern: "^(?:[A-Za-z]:|/|\\\\|[A-Za-z][A-Za-z0-9+.-]*:)" },
      { pattern: "(?:^|[\\\\/])\\.\\.(?:[\\\\/]|$)" }
    ]
  }
};

/**
 * @lang zh-CN 面向 Pug 入口与可选生成绑定配置 的 JSON Schema 结构约束。运行器另做路径解析与选项组合校验。
 * @lang en JSON Schema structure for Pug entries and optional generated-binding configuration. The runner separately resolves paths and validates option combinations.
 */
export const PUGDOC_CONFIG_JSON_SCHEMA = Object.freeze({
  $schema: "https://json-schema.org/draft/2020-12/schema",
  $id: PUGDOC_CONFIG_SCHEMA_ID,
  title: "PugDoc Config",
  type: "object",
  additionalProperties: false,
  required: ["schemaVersion", "workspaceRoot", "outputDirectory", "inputs"],
  properties: {
    $schema: { const: PUGDOC_CONFIG_SCHEMA_ID },
    schemaVersion: { const: PUGDOC_CONFIG_SCHEMA_VERSION },
    workspaceRoot: relativePath,
    outputDirectory: relativePath,
    inputs: {
      type: "array",
      minItems: 1,
      items: {
        type: "object",
        additionalProperties: false,
        required: ["kind", "path"],
        properties: {
          kind: { enum: ["pug-entry"] },
          path: relativePath,
          artifactBasePath: relativePath,
          locals: { type: "object" },
          generatedBindingLocals: {
            type: "object",
            additionalProperties: false,
            required: ["contract", "contractVersion", "adapterId", "inputId", "bindingAllowlist", "privacyClassification", "values"],
            properties: {
              contract: { const: "generated-doc-locals" },
              contractVersion: { const: "0.1.0-draft-input" },
              adapterId: { const: "pug" },
              inputId: { type: "string", minLength: 1 },
              bindingAllowlist: { type: "array", uniqueItems: true, items: { type: "string", pattern: "^[A-Za-z_$][A-Za-z0-9_$]*$" } },
              privacyClassification: { enum: ["metadata-only", "sensitive-not-serialized"] },
              values: { type: "object" }
            }
          }
        }
      }
    },
    options: {
      type: "object",
      additionalProperties: false,
      properties: {
        emitDocSourceMap: { type: "boolean" },
        emitGeneratedDocumentationBinding: { type: "boolean" },
        pretty: { type: "boolean" },
        sourcesContentPolicy: { enum: ["none", "reference", "embed"] },
        writeResultManifest: { type: "boolean" }
      }
    },
    profileIds: {
      type: "array",
      minItems: 1,
      uniqueItems: true,
      items: { type: "string", pattern: "^[a-z0-9][a-z0-9._-]*$" }
    }
  }
});
