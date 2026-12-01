import {
  PUGDOC_INPUT_KINDS,
  PUGDOC_OUTPUT_KINDS,
  PUGDOC_RUNNER_VERSION,
  runPugDoc
} from "@hia-doc/pugdoc-runner";

/**
 * @lang zh-CN Pug 文档生成 的固定 SDK 草案描述符。
 * @lang en Fixed draft SDK descriptor for Pug documentation generation.
 * @property {string} contract <lang><zh-CN>生产器描述符的契约名。</zh-CN><en>Descriptor contract name.</en></lang>
 * @property {string} contractVersion <lang><zh-CN>描述符的精确草案版本 0.1.0-draft。</zh-CN><en>Exact descriptor draft version 0.1.0-draft.</en></lang>
 * @property {string} id <lang><zh-CN>宿主用于引用此生产器的标识。</zh-CN><en>Identifier used by the host to refer to this producer.</en></lang>
 * @property {string} version <lang><zh-CN>运行器版本，随生产结果记录。</zh-CN><en>Runner version recorded in production results.</en></lang>
 * @property {string} displayName <lang><zh-CN>供宿主显示的生产器名称。</zh-CN><en>Producer name for host display.</en></lang>
 * @property {string[]} inputKinds <lang><zh-CN>运行器接受的 Pug 入口文件种类。</zh-CN><en>Pug entry file kinds accepted by the runner.</en></lang>
 * @property {string[]} outputKinds <lang><zh-CN>HTML、文档和链接产物，生成绑定侧载需要显式启用。</zh-CN><en>HTML, documentation and linkage artifacts, with generated-binding sidecars available by explicit opt-in.</en></lang>
 * @property {object} capabilities <lang><zh-CN>支持源码关联。增量和监视构建均关闭。</zh-CN><en>Source linkage is supported. Incremental and watch builds are disabled.</en></lang>
 */
export const pugdocProducerDescriptor = Object.freeze({
  contract: "documentation-producer",
  contractVersion: "0.1.0-draft",
  id: "pugdoc",
  version: PUGDOC_RUNNER_VERSION,
  displayName: "PugDoc",
  inputKinds: [...PUGDOC_INPUT_KINDS],
  outputKinds: [...PUGDOC_OUTPUT_KINDS],
  capabilities: {
    sourceLinkage: true,
    incremental: false,
    watch: false
  }
});

/**
 * @lang zh-CN 由 SDK 宿主调用的 Pug 文档生成 入口，直接委托同一个独立运行器。
 * @lang en Pug documentation generation entry point for SDK hosts. Delegates directly to the same standalone runner.
 */
export const pugdocProducer = Object.freeze({
  descriptor: pugdocProducerDescriptor,
  /**
   * @lang zh-CN 委托同一 Pug 运行器处理宿主请求。
   * @lang en Delegates the host request to the same Pug runner.
   * @param {object} request <lang><zh-CN>含授权 Pug 入口与输出路径的宿主请求。</zh-CN><en>Host request with authorized Pug entries and an output path.</en></lang>
   * @param {object} [context] <lang><zh-CN>可选进度回调和中止信号。</zh-CN><en>Optional progress callback and abort signal.</en></lang>
   * @returns {Promise<object>} <lang><zh-CN>Pug 生产结果和实际登记的工件。</zh-CN><en>Pug producer result with the actual inventoried artifacts.</en></lang>
   */
  produce(request, context = {}) {
    return runPugDoc(request, context);
  }
});

export default pugdocProducer;
