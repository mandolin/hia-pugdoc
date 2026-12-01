/**
 * @lang zh-CN Pug 文档提取工件的契约名。
 * @lang en Contract name for the Pug documentation extraction artifact.
 */
export const PUGDOC_EXTRACTION_CONTRACT = "hia-pugdoc-extraction";
/**
 * @lang zh-CN Pug 文档提取工件的精确草案版本。
 * @lang en Exact draft version of the Pug extraction artifact.
 */
export const PUGDOC_EXTRACTION_CONTRACT_VERSION = "0.1.0-draft";
/**
 * @lang zh-CN Pug 提取 schema 的历史标识。
 * @lang en Historical identifier for the Pug extraction schema.
 */
export const PUGDOC_EXTRACTION_SCHEMA_ID = "https://hia-doc.local/schema/hia-pugdoc-extraction-0.1.0-draft.json";
/**
 * @lang zh-CN Pug 文档提取 profile 的版本标记。
 * @lang en Version label of the Pug documentation extraction profile.
 */
export const PUGDOC_PROFILE_VERSION = "0.1.0-draft";

/**
 * @lang zh-CN Pug 提取使用的 HTML 和模板专属符号种类。
 * @lang en HTML and template-specific symbol kinds used by Pug extraction.
 */
export const PUGDOC_SYMBOL_KINDS = Object.freeze({
  component: "html-component",
  element: "html-element",
  template: "html-template",
  attribute: "html-attribute",
  slot: "html-slot",
  event: "html-event",
  styleHook: "html-style-hook",
  mixin: "pug-mixin",
  block: "pug-block",
  include: "pug-include",
  extends: "pug-extends"
});

/**
 * @lang zh-CN PugDoc 支持的文档标签，包含说明、示例与语言。
 * @lang en Documentation tags supported by PugDoc, including descriptions, examples and locales.
 */
export const PUGDOC_TAGS = Object.freeze([
  "component",
  "element",
  "template",
  "attr",
  "slot",
  "event",
  "stylehook",
  "description",
  "example",
  "lang",
  "mixin",
  "block",
  "include",
  "extends"
]);

const TAG_TO_KIND = Object.freeze({
  component: PUGDOC_SYMBOL_KINDS.component,
  element: PUGDOC_SYMBOL_KINDS.element,
  template: PUGDOC_SYMBOL_KINDS.template,
  attr: PUGDOC_SYMBOL_KINDS.attribute,
  slot: PUGDOC_SYMBOL_KINDS.slot,
  event: PUGDOC_SYMBOL_KINDS.event,
  stylehook: PUGDOC_SYMBOL_KINDS.styleHook,
  mixin: PUGDOC_SYMBOL_KINDS.mixin,
  block: PUGDOC_SYMBOL_KINDS.block,
  include: PUGDOC_SYMBOL_KINDS.include,
  extends: PUGDOC_SYMBOL_KINDS.extends
});

/**
 * @lang zh-CN Pug 提取的结构，包含直接来源、符号、注释、文件关系和诊断。
 * @lang en Pug extraction structure for direct sources, symbols, annotations, file relationships and diagnostics.
 */
export const PUGDOC_EXTRACTION_JSON_SCHEMA = Object.freeze({
  $schema: "https://json-schema.org/draft/2020-12/schema",
  $id: PUGDOC_EXTRACTION_SCHEMA_ID,
  type: "object",
  required: ["contract", "contractVersion", "producer", "profile", "sources", "symbols", "annotations", "relations", "diagnostics"],
  additionalProperties: true,
  properties: {
    contract: { const: PUGDOC_EXTRACTION_CONTRACT },
    contractVersion: { const: PUGDOC_EXTRACTION_CONTRACT_VERSION },
    producer: { type: "object" },
    profile: { type: "object" },
    sources: { type: "array" },
    symbols: { type: "array" },
    annotations: { type: "array" },
    relations: { type: "array" },
    diagnostics: { type: "array" },
    metadata: { type: "object" }
  }
});

/**
 * @lang zh-CN 规范化标签后查询 PugDoc 的符号种类。
 * @lang en Normalizes a tag and looks up its PugDoc symbol kind.
 * @param {unknown} tag <lang><zh-CN>待检查的注释标签。</zh-CN><en>Annotation tag to inspect.</en></lang>
 * @returns {(string|null)} <lang><zh-CN>对应符号种类，无映射时返回 null。</zh-CN><en>Corresponding symbol kind, or null when no mapping exists.</en></lang>
 */
export function getPugDocSymbolKind(tag) {
  return TAG_TO_KIND[normalizePugDocTag(tag)] ?? null;
}

/**
 * @lang zh-CN 规范化标签后检查 PugDoc 注释标签表。
 * @lang en Normalizes a tag and checks the PugDoc annotation registry.
 * @param {unknown} tag <lang><zh-CN>待检查的注释标签。</zh-CN><en>Annotation tag to inspect.</en></lang>
 * @returns {boolean} <lang><zh-CN>是否在标签表内。</zh-CN><en>Whether the tag occurs in the registry.</en></lang>
 */
export function isPugDocTag(tag) {
  return PUGDOC_TAGS.includes(normalizePugDocTag(tag));
}

/**
 * @lang zh-CN 将标签转为小写文本并移除连字符。
 * @lang en Converts a tag to lowercase text and removes hyphens.
 * @param {unknown} tag <lang><zh-CN>待检查的注释标签。</zh-CN><en>Annotation tag to inspect.</en></lang>
 * @returns {string} <lang><zh-CN>规范化标签文本。</zh-CN><en>Normalized tag text.</en></lang>
 */
export function normalizePugDocTag(tag) {
  return String(tag).toLowerCase().replace(/-/g, "");
}
