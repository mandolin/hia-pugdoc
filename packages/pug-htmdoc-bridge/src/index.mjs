import { PUGDOC_EXTRACTION_CONTRACT } from "@hia-doc/pugdoc-spec";

const HTMDOC_EXTRACTION_CONTRACT = "hia-htmdoc-extraction";
const HTMDOC_EXTRACTION_CONTRACT_VERSION = "0.1.0-draft";
const HTMDOC_PROFILE_VERSION = "0.1.0-draft";

/**
 * @lang zh-CN 把 Pug 中的 HTML 符号和 mixin 投影到历史 HTMDoc 工件。保留原 Pug 引用，生成 HTML 的精确范围为空。
 * @lang en Projects HTML symbols and mixins from Pug into the historical HTMDoc artifact. Preserves Pug references and leaves exact ranges in generated HTML empty.
 * @param {object} pugArtifact <lang><zh-CN>带符号、注释和关系的 Pug 提取工件。</zh-CN><en>Pug extraction artifact with symbols, annotations and relationships.</en></lang>
 * @param {object} [options] <lang><zh-CN>可选生成 HTML 路径和文档地图引用。生成路径默认 dist/output.html。</zh-CN><en>Optional generated HTML path and documentation-map reference. The path defaults to dist/output.html.</en></lang>
 * @returns {object} <lang><zh-CN>保留原 Pug 归属、已解析语言字段与无正文策略的 HTMDoc 草案工件。嵌套语言模型复用输入。</zh-CN><en>Draft HTMDoc artifact retaining Pug provenance, resolved locale fields and a body-free policy. Nested locale models are shared with the input.</en></lang>
 * @throws {Error} <lang><zh-CN>提取工件契约、符号数组或生成路径无效。</zh-CN><en>The extraction contract, symbol array or generated path is invalid.</en></lang>
 */
export function pugDocToHtmlExtraction(pugArtifact, options = {}) {
  assertPugDocArtifact(pugArtifact);
  const htmlPath = normalizeSourcePath(options.htmlPath ?? "dist/output.html");
  const symbols = pugArtifact.symbols
    .filter((symbol) => symbol.kind.startsWith("html-") || symbol.kind === "pug-mixin")
    .map((symbol) => mapPugSymbolToHtmlSymbol(symbol, htmlPath));

  return {
    contract: HTMDOC_EXTRACTION_CONTRACT,
    contractVersion: HTMDOC_EXTRACTION_CONTRACT_VERSION,
    producer: {
      name: "@hia-doc/pug-htmdoc-bridge",
      version: "0.0.0"
    },
    profile: {
      name: "pug-htmdoc-bridge",
      version: HTMDOC_PROFILE_VERSION
    },
    // <lang><zh-CN>原提取器已决定语言清单和默认语言，仅当输入声明时输出。</zh-CN><en>The extractor decides the locale inventory and default. Emit them only when declared by the input.</en></lang>
    ...(pugArtifact.defaultLocale === undefined ? {} : { defaultLocale: pugArtifact.defaultLocale }),
    ...(pugArtifact.locales === undefined ? {} : { locales: pugArtifact.locales }),
    source: {
      kind: "html",
      path: htmlPath
    },
    symbols,
    annotations: pugArtifact.annotations.map((annotation) => ({
      ...annotation,
      source: {
        path: htmlPath,
        range: null
      },
      pugSource: annotation.source
    })),
    diagnostics: pugArtifact.diagnostics ?? [],
    sourceMap: {
      kind: "hia-doc-source-map-ref",
      href: options.docSourceMapPath ?? null,
      sourcesContentPolicy: "none"
    },
    metadata: {
      sourceContract: pugArtifact.contract,
      pugSources: pugArtifact.sources,
      relations: pugArtifact.relations
    }
  };
}

/**
 * @lang zh-CN 检查 Pug 工件的契约名和 symbols 数组，供桥接入口使用。
 * @lang en Checks the Pug artifact contract name and symbols array for bridge callers.
 * @param {object} artifact <lang><zh-CN>调用方提供的提取工件。</zh-CN><en>Extraction artifact supplied by the caller.</en></lang>
 * @throws {Error} <lang><zh-CN>工件缺失、契约名不符或 symbols 不是数组。</zh-CN><en>The artifact is missing, the contract name differs, or symbols is not an array.</en></lang>
 */
export function assertPugDocArtifact(artifact) {
  if (!artifact || artifact.contract !== PUGDOC_EXTRACTION_CONTRACT) {
    throw new Error(`Expected ${PUGDOC_EXTRACTION_CONTRACT} artifact.`);
  }
  if (!Array.isArray(artifact.symbols)) {
    throw new Error("PugDoc extraction artifact must contain symbols array.");
  }
}

/**
 * @lang zh-CN 将已有 Pug 符号投影到生成 HTML，沿用字段语言解析与符号身份。
 * @lang en Projects a Pug symbol into generated HTML while preserving field-localization decisions and symbol identity.
 * @param {object} symbol <lang><zh-CN>从 Pug 提取的符号。</zh-CN><en>Symbol from Pug extraction.</en></lang>
 * @param {string} htmlPath <lang><zh-CN>已规范化的相对 HTML 工件路径。</zh-CN><en>Normalized relative HTML artifact path.</en></lang>
 * @returns {object} <lang><zh-CN>新 HTML 符号，生成范围为 null。</zh-CN><en>New HTML symbol with a null generated range.</en></lang>
 */
function mapPugSymbolToHtmlSymbol(symbol, htmlPath) {
  // <lang><zh-CN>mixin 在 HTML 侧表示模板，保留原符号标识供地图查找。</zh-CN><en>A mixin is an HTML template in the projection while its original ID remains available to the map.</en></lang>
  const htmlKind = symbol.kind === "pug-mixin" ? "html-template" : symbol.kind;
  return {
    id: symbol.id,
    kind: htmlKind,
    name: symbol.name,
    // <lang><zh-CN>缺省键按 JSON 工件语义省略，保留已有父级和摘要。</zh-CN><en>Omit absent keys as on the JSON wire while retaining any existing parent and summary.</en></lang>
    ...(symbol.parentId === undefined ? {} : { parentId: symbol.parentId }),
    ...(symbol.summary === undefined ? {} : { summary: symbol.summary }),
    source: {
      path: htmlPath,
      range: null,
      rangeSource: "adapter",
      confidence: symbol.kind === "pug-mixin" ? "medium" : "high"
    },
    ...(symbol.annotation === undefined ? {} : { annotation: symbol.annotation }),
    // <lang><zh-CN>透传完整语言模型，保留块、片段、回退及来源记录。</zh-CN><en>Carry the whole locale model, including blocks, segments, fallbacks and provenance.</en></lang>
    ...(symbol.i18n ? { i18n: symbol.i18n } : {}),
    metadata: {
      bridge: "pug-htmdoc",
      pugSource: symbol.source,
      target: symbol.metadata?.target ?? null,
      selector: selectorForSymbol(symbol)
    }
  };
}

function selectorForSymbol(symbol) {
  if (symbol.kind === "html-component") {
    return `[data-component="${symbol.name}"]`;
  }
  if (symbol.kind === "pug-mixin") {
    return `[data-pug-mixin="${symbol.name}"]`;
  }
  return null;
}

function normalizeSourcePath(sourcePath) {
  const normalized = String(sourcePath).replaceAll("\\", "/");
  if (!normalized || normalized.startsWith("/") || /^[a-zA-Z]:\//.test(normalized) || normalized.split("/").includes("..")) {
    throw new Error(`Unsafe HTMDoc bridge source path: ${sourcePath}`);
  }
  return normalized;
}
