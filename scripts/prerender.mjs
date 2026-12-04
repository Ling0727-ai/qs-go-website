import {mkdir, readFile, writeFile} from 'node:fs/promises'
import {execFile} from 'node:child_process'
import {join} from 'node:path'
import {promisify} from 'node:util'
import {marked} from 'marked'

const execFileAsync = promisify(execFile)
const siteUrl = 'https://qualityscaler-go.lingxin.org'
const distDir = join(process.cwd(), 'dist')
const publicDir = join(process.cwd(), 'public')
const baseHtml = await readFile(join(distDir, 'index.html'), 'utf8')
const homeContent = JSON.parse(await readFile(join(process.cwd(), 'src', 'home-content.json'), 'utf8'))
const versionMeta = JSON.parse(await readFile(join(publicDir, 'version.json'), 'utf8'))
const appVersion = versionMeta.version || 'v5.2.1'
const { steamUrl, trialUrl, steamBranches } = homeContent
const contentLastmod = '2026-12-04'
const rootSources = ['index.html', 'src/App.vue', 'src/home-content.json', 'src/styles.css', 'scripts/prerender.mjs']
const zhDocSources = ['public/doc/USER_MANUAL-zh_cn.md']
const enDocSources = ['public/doc/USER_MANUAL-en.md']

const [rootLastmod, zhDocLastmod, enDocLastmod] = await Promise.all([
  gitLastmod(rootSources),
  gitLastmod(zhDocSources),
  gitLastmod(enDocSources),
])

const rootPages = [
  {
    output: '',
    lang: 'zh-CN',
    canonical: `${siteUrl}/`,
    lastmod: rootLastmod,
    title: homeContent.zh.metaTitle,
    description: homeContent.zh.metaDescription,
    alternateZh: `${siteUrl}/`,
    alternateEn: `${siteUrl}/en/`,
    content: rootContent('zh'),
  },
  {
    output: 'en',
    lang: 'en',
    canonical: `${siteUrl}/en/`,
    lastmod: rootLastmod,
    title: homeContent.en.metaTitle,
    description: homeContent.en.metaDescription,
    alternateZh: `${siteUrl}/`,
    alternateEn: `${siteUrl}/en/`,
    content: rootContent('en'),
  },
]

const docPages = [
  {
    output: 'doc',
    lang: 'zh-CN',
    canonical: `${siteUrl}/doc/`,
    lastmod: zhDocLastmod,
    title: 'QualityScaler-Go 用户手册 | 安装、模型与故障排查',
    description: 'QualityScaler-Go 中文用户手册，涵盖 Windows 安装、版本选择、CUDA 与 cuDNN 配置、TensorRT 加速、模型选型、显存分块、Memory 与 Disk 视频管线、人脸增强和批量处理。提供显存不足、GPU 未生效、输出无声、画面接缝及启动异常的排查步骤，用于本地图片与视频超分修复。',
    alternateZh: `${siteUrl}/doc/`,
    alternateEn: `${siteUrl}/en/doc/`,
    markdown: 'USER_MANUAL-zh_cn.md',
  },
  {
    output: join('en', 'doc'),
    lang: 'en',
    canonical: `${siteUrl}/en/doc/`,
    lastmod: enDocLastmod,
    title: 'QualityScaler-Go User Manual | Setup, models and troubleshooting',
    description: 'QualityScaler-Go user manual covering installation, CUDA and cuDNN setup, AI model selection, VRAM settings, video pipelines, and troubleshooting.',
    alternateZh: `${siteUrl}/doc/`,
    alternateEn: `${siteUrl}/en/doc/`,
    markdown: 'USER_MANUAL-en.md',
  },
]

for (const page of rootPages) {
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'QualityScaler-Go',
    applicationCategory: 'MultimediaApplication',
    operatingSystem: 'Windows 10, Windows 11',
    softwareVersion: appVersion,
    inLanguage: page.lang,
    description: page.description,
    url: page.canonical,
    image: `${siteUrl}/miao.png`,
    screenshot: `${siteUrl}/pic/0801_RealESR_Gx4_InputR-50_OutputR-100.jpg`,
    downloadUrl: trialUrl,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
      availability: 'https://schema.org/InStock',
      url: trialUrl,
    },
    featureList: [
      'Local image and video super-resolution',
      'Real-ESRGAN and BSRGAN restoration models',
      'Face restoration with RestoreFormer++, VQFR v2, and Face DAT',
      'TensorRT, ONNX CUDA, and ONNX CPU editions',
      'Batch processing with preserved video audio and frame rate',
    ],
    dateModified: page.lastmod,
    license: 'https://opensource.org/licenses/MIT',
    sameAs: [
      steamUrl,
      'https://github.com/Ling0727-ai/QualityScaler-go',
      'https://github.com/Ling0727-ai/qs-go-website',
      'https://ko-fi.com/lingxin07',
    ],
  }
  await writePage(page.output, renderPage(page, structuredData))
}

for (const page of docPages) {
  const markdown = await readFile(join(publicDir, 'doc', page.markdown), 'utf8')
  const { html, toc } = renderMarkdown(markdown)
  const content = `
    <div class="site-shell">
      <main class="doc-page">
        <aside class="doc-sidebar">
          <nav aria-label="Documentation table of contents">${toc}</nav>
        </aside>
        <article class="doc-content"><div>${html}</div></article>
      </main>
    </div>`
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: page.title.split(' | ')[0],
    description: page.description,
    inLanguage: page.lang,
    url: page.canonical,
    dateModified: page.lastmod,
    author: {
      '@type': 'Organization',
      name: 'QualityScaler-Go contributors',
      url: 'https://github.com/Ling0727-ai/QualityScaler-go',
    },
  }
  await writePage(page.output, renderPage({ ...page, content }, structuredData))
}

const sitemap = renderSitemap([
  {
    loc: `${siteUrl}/`,
    lastmod: rootLastmod,
    changefreq: 'weekly',
    priority: '1.0',
    zh: `${siteUrl}/`,
    en: `${siteUrl}/en/`,
  },
  {
    loc: `${siteUrl}/en/`,
    lastmod: rootLastmod,
    changefreq: 'weekly',
    priority: '0.9',
    zh: `${siteUrl}/`,
    en: `${siteUrl}/en/`,
  },
  {
    loc: `${siteUrl}/doc/`,
    lastmod: zhDocLastmod,
    changefreq: 'monthly',
    priority: '0.8',
    zh: `${siteUrl}/doc/`,
    en: `${siteUrl}/en/doc/`,
  },
  {
    loc: `${siteUrl}/en/doc/`,
    lastmod: enDocLastmod,
    changefreq: 'monthly',
    priority: '0.8',
    zh: `${siteUrl}/doc/`,
    en: `${siteUrl}/en/doc/`,
  },
])
await writeIfChanged(join(distDir, 'sitemap.xml'), sitemap)
await writeIfChanged(join(publicDir, 'sitemap.xml'), sitemap)

const notFound = renderPage({
  lang: 'zh-CN',
  title: '页面未找到 | QualityScaler-Go',
  description: '请求的页面不存在。',
  robots: 'noindex, nofollow',
  content: '<main><h1>页面未找到</h1><p><a href="/">返回 QualityScaler-Go 首页</a></p></main>',
})
await writeFile(join(distDir, '404.html'), notFound)

function rootContent(lang) {
  const home = homeContent[lang]
  const isEn = lang === 'en'
  const headerNav = isEn
    ? `<header><nav aria-label="Main navigation"><a href="/en/">QualityScaler-Go (${escapeHtml(appVersion)})</a> · <a href="#features">Architecture</a> · <a href="#pipeline">Pipeline</a> · <a href="#models">Models</a> · <a href="#download">Releases</a> · <a href="/en/doc/">User Manual</a> · <a href="/">中文</a></nav></header>`
    : `<header><nav aria-label="主导航"><a href="/">QualityScaler-Go (${escapeHtml(appVersion)})</a> · <a href="#features">核心架构</a> · <a href="#pipeline">管线模式</a> · <a href="#models">模型矩阵</a> · <a href="#download">发行版本</a> · <a href="/doc/">中文手册</a> · <a href="/en/">English</a></nav></header>`

  const heroImgAlt = isEn
    ? 'QualityScaler-Go Real-ESRGAN x4 200% local AI image upscaling comparison'
    : 'QualityScaler-Go Real-ESRGAN x4 本地 AI 图片放大 200% 效果对比'

  const intro = `
    <section>
      <h1>QualityScaler-Go | ${escapeHtml(home.title)}</h1>
      <p>${escapeHtml(home.summary)}</p>
      <p><a href="${steamUrl}">${escapeHtml(home.steamAction)}</a> · <a href="${trialUrl}">${escapeHtml(home.trialAction)}</a></p>
      <figure>
        <img src="/pic/0801_RealESR_Gx4_InputR-50_OutputR-100.jpg" alt="${escapeHtml(heroImgAlt)}" width="4080" height="2712" style="max-width: 100%; height: auto" />
        <figcaption>${escapeHtml(heroImgAlt)}</figcaption>
      </figure>
    </section>
    <section id="features"><h2>${escapeHtml(home.featuresTitle)}</h2>${home.featuresIntro.map(paragraph => `<p>${escapeHtml(paragraph)}</p>`).join('')}</section>
    <section id="download"><h2>${escapeHtml(home.editionsTitle)}</h2>
      <p>${escapeHtml(home.steamDesc)} <a href="${steamUrl}">${escapeHtml(home.steamAction)}</a></p>
      <p>${escapeHtml(home.trialDesc)} <a href="${trialUrl}">${escapeHtml(home.trialAction)}</a></p>
      <h3 id="steam-versions">${escapeHtml(home.steamVersionsTitle)}</h3>
      <ol>${home.steamVersionSteps.map(step => `<li>${escapeHtml(step)}</li>`).join('')}</ol>
      <ul>${steamBranches.map(branch => `<li><code>${escapeHtml(branch.id)}</code> · ${escapeHtml(branch[lang])}</li>`).join('')}</ul>
    </section>`

  if (isEn) {
    return `
      ${headerNav}
      <main id="top">
        ${intro}
        <section id="pipeline"><h2>Memory and Disk Video Pipelines</h2><p>Stream decoded video frames through host memory for maximum throughput on constant-frame-rate (CFR) video, or stage intermediate frames on disk for variable-frame-rate (VFR) synchronization, checkpoint resume, and frame-level inspection. Supports CLI and Standalone WebUI via <code>QualityScaler-Go.exe --no-window</code> or <code>--server</code>, plus Winget and Scoop installation.</p></section>
        <section><h2>Choose an edition for your hardware</h2><p>TensorRT editions target supported NVIDIA GPUs for maximum throughput. ONNX CUDA editions use CUDA where TensorRT is unavailable, while ONNX CPU editions provide a no-GPU fallback. The application can automatically fall back when a preferred accelerator or model cannot run on the current machine.</p></section>
        <section id="models"><h2>Models and processing controls</h2><p>Real-ESRGAN x4, Real-ESRGAN Anime, BSRGAN x2 and x4, Real-CUGAN v3 x2, x3 and x4, MSharpx4, RestoreFormer++, VQFR v2, Face DAT x4, SCUNet GAN, SCUNet PSNR, DeblurGAN v2, and IRCNN cover general restoration, anime, face enhancement, denoising, sharpening, and deblurring. Browse the <a href="https://huggingface.co/lingxin07/QualityScaler-Go_models">QualityScaler-Go model weights on Hugging Face</a>. The interface exposes model selection, scale, tile and VRAM-related controls, face enhancement, and memory or disk video-pipeline modes so that long videos can be balanced against available storage and GPU memory.</p></section>
        <section><h2>Before downloading</h2><p>Review the installation requirements, edition guide, model descriptions, and troubleshooting steps in the manual. The source repository hosts the MIT license and tracks reproducible issues.</p></section>
      </main>
      <footer><nav aria-label="Related QualityScaler-Go resources"><a href="/en/doc/">Read the complete user manual</a> · <a href="https://huggingface.co/lingxin07/QualityScaler-Go_models">Browse model weights on Hugging Face</a> · <a href="https://github.com/Ling0727-ai/QualityScaler-go">Browse source code</a> · <a href="${steamUrl}">Steam Full Version</a> · <a href="/" hreflang="zh-CN" lang="zh-CN">中文页面</a></nav></footer>`
  }

  return `
    ${headerNav}
    <main id="top">
      ${intro}
      <section id="pipeline"><h2>Memory 内存直通与 Disk 磁盘视频管线</h2><p>Memory 内存管线不产生临时帧文件，适合常规恒定帧率（CFR）视频追求极限吞吐；Disk 磁盘管线将中间帧暂存到磁盘，支持任务断点恢复、逐帧排查与可变帧率（VFR）视频音画同步。支持通过 <code>QualityScaler-Go.exe --no-window</code> 或 <code>--server</code> 启动独立 WebUI，并支持 Winget 与 Scoop 包管理器安装。</p></section>
      <section><h2>按硬件选择加速版本</h2><p>TensorRT 版本面向兼容的 NVIDIA GPU，以获得更高吞吐；没有 TensorRT 环境时可选择 ONNX CUDA 版本；ONNX CPU 版本则提供不依赖独立显卡的回退方案。首选加速器或模型无法运行时，程序可自动回退以保持可用。</p></section>
      <section id="models"><h2>模型与处理控制</h2><p>Real-ESRGAN x4、Real-ESRGAN Anime、BSRGAN x2 与 x4、Real-CUGAN v3 x2/x3/x4、MSharpx4、RestoreFormer++、VQFR v2、Face DAT x4、SCUNet GAN、SCUNet PSNR、DeblurGAN v2 和 IRCNN，覆盖通用图像修复、动漫增强、人脸修复、降噪、锐化与去模糊。可在 <a href="https://huggingface.co/lingxin07/QualityScaler-Go_models">Hugging Face 查看 QualityScaler-Go 模型权重</a>。界面提供模型、倍率、分块和显存相关设置，以及人脸增强、内存/磁盘视频管线等选项，便于根据显存和存储空间平衡长视频处理。</p></section>
      <section><h2>下载前可查阅的资料</h2><p>用户手册说明安装要求、版本选择、模型用途和故障排查。源码仓库提供 MIT 许可证，也可以在仓库提交可复现的问题。</p></section>
    </main>
    <footer><nav aria-label="QualityScaler-Go 相关资源"><a href="/doc/">阅读完整用户手册</a> · <a href="https://huggingface.co/lingxin07/QualityScaler-Go_models">在 Hugging Face 查看模型权重</a> · <a href="https://github.com/Ling0727-ai/QualityScaler-go">浏览源代码</a> · <a href="${steamUrl}">Steam 正式版</a> · <a href="/en/" hreflang="en" lang="en">English</a></nav></footer>`
}

function renderMarkdown(markdown) {
  const usedIds = new Map()
  const toc = []
  const parsed = marked.parse(markdown)
  const html = parsed.replace(/<h([1-6])>([\s\S]*?)<\/h\1>/g, (_, level, innerHtml) => {
    const text = stripHtml(innerHtml)
    const baseId = slugify(text) || 'section'
    const count = usedIds.get(baseId) || 0
    usedIds.set(baseId, count + 1)
    const id = count ? `${baseId}-${count + 1}` : baseId
    if (level === '2' || level === '3') {
      toc.push(`<a class="toc-h${level}" href="#${id}">${escapeHtml(text)}</a>`)
    }
    return `<h${level} id="${id}">${innerHtml}</h${level}>`
  })
  return { html, toc: toc.join('') }
}

function renderPage(page, structuredData) {
  let html = baseHtml
    .replace(/<html lang="[^"]+">/, `<html lang="${page.lang}">`)
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(page.title)}</title>`)
    .replace(/<meta\s+name="description"[\s\S]*?\/>/, `<meta name="description" content="${escapeHtml(page.description)}" />`)
    .replace(/<meta name="robots" content="[^"]*" \/>/, `<meta name="robots" content="${page.robots || 'index, follow'}" />`)
    .replace(/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${escapeHtml(page.title)}" />`)
    .replace(/<meta\s+property="og:description"[\s\S]*?\/>/, `<meta property="og:description" content="${escapeHtml(page.description)}" />`)
    .replace(/<meta property="og:type" content="[^"]*" \/>/, `<meta property="og:type" content="${structuredData?.['@type'] === 'TechArticle' ? 'article' : 'website'}" />`)
    .replace(/<meta property="og:url" content="[^"]*" \/>/, page.canonical ? `<meta property="og:url" content="${page.canonical}" />` : '')
    .replace(/\s*<link rel="canonical"[^>]*\/>/, '')
    .replace(/\s*<link rel="alternate"[^>]*\/>/g, '')
    .replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/, '')
    .replace(/\s*<meta name="twitter:title"[^>]*\/>/g, '')
    .replace(/\s*<meta name="twitter:description"[^>]*\/>/g, '')
    .replace(/\s*<meta name="twitter:image"[^>]*\/>/g, '')

  const seoLinks = page.canonical
    ? `
    <link rel="canonical" href="${page.canonical}" />
    <link rel="alternate" hreflang="zh-CN" href="${page.alternateZh}" />
    <link rel="alternate" hreflang="en" href="${page.alternateEn}" />
    <link rel="alternate" hreflang="x-default" href="${page.alternateZh}" />`
    : ''
  const extraHead = `${seoLinks}
    <meta name="twitter:title" content="${escapeHtml(page.title)}" />
    <meta name="twitter:description" content="${escapeHtml(page.description)}" />
    <meta name="twitter:image" content="${siteUrl}/miao.png" />
    ${structuredData ? `<script type="application/ld+json">${JSON.stringify(structuredData)}</script>` : ''}`
  html = html.replace('</head>', `${extraHead}\n  </head>`)
  return html
    .replace(/<div id="app">[\s\S]*?<\/div>/, `<div id="app">${page.content}</div>`)
    .replace(/[ \t]+$/gm, '')
}

async function writePage(relativeDir, html) {
  const outputDir = join(distDir, relativeDir)
  await mkdir(outputDir, { recursive: true })
  await writeFile(join(outputDir, 'index.html'), html)
  if (relativeDir) {
    await writeFile(join(distDir, `${relativeDir}.html`), html)
  }
}

async function writeIfChanged(path, content) {
  try {
    const existing = await readFile(path, 'utf8')
    if (existing.replace(/\r\n/g, '\n') === content) return
  } catch {
    // File does not exist yet, fall through and write it.
  }
  await writeFile(path, content)
}

async function gitLastmod(paths) {
  try {
    const {stdout} = await execFileAsync('git', ['log', '-1', '--format=%cs', '--', ...paths], {
      cwd: process.cwd(),
    })
    const value = stdout.trim()
    if (/^\d{4}-\d{2}-\d{2}$/.test(value) && value > contentLastmod) return value
  } catch {
    // Fall back to the last known content change when git history is unavailable.
  }
  return contentLastmod
}

function renderSitemap(pages) {
  const entries = pages
    .map(
      (page) => `  <url>
    <loc>${page.loc}</loc>
    <lastmod>${page.lastmod}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
    <xhtml:link rel="alternate" hreflang="zh-CN" href="${page.zh}" />
    <xhtml:link rel="alternate" hreflang="en" href="${page.en}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${page.zh}" />
  </url>`,
    )
    .join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries}
</urlset>
`
}

function slugify(text) {
  return text.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^\w\u4e00-\u9fa5-]/g, '')
}

function stripHtml(value) {
  return value.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim()
}

function escapeHtml(value) {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}
