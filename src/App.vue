<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { marked } from 'marked'
import {
  ArrowDownToLine,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Cpu,
  Film,
  Heart,
  Layers,
  Menu,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  UserCheck,
  X,
  Zap,
} from '@lucide/vue'
import ComparisonSlider from './components/ComparisonSlider.vue'
import TerminalShowcase from './components/TerminalShowcase.vue'
import homeContent from './home-content.json'
import { siteCopy, type Edition, type Lang, type Theme } from './data/siteCopy'

const routePath = window.location.pathname
const lang = ref<Lang>(routePath === '/en' || routePath.startsWith('/en/') ? 'en' : 'zh')
const theme = ref<Theme>(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')
const version = ref('v5.2.1')
const { steamUrl, trialUrl, steamBranches } = homeContent

const mobileMenuOpen = ref(false)
const activeSection = ref<string>('features')
const activeModelTab = ref(0)

const isDocPage = ref(routePath.startsWith('/doc') || routePath.startsWith('/en/doc'))
const docHtml = ref('')
const docLoading = ref(false)
const docError = ref('')
const tocItems = ref<Array<{ id: string; text: string; level: 2 | 3 }>>([])
const activeHeading = ref('')
const docSidebarDocked = ref(false)

let removeTocScrollListener: (() => void) | null = null
let removeSectionScrollListener: (() => void) | null = null
let removeSystemThemeListener: (() => void) | null = null
let sectionObserver: IntersectionObserver | null = null
let lastAutoScrolledTocId = ''

const t = computed(() => siteCopy[lang.value])
const home = computed(() => homeContent[lang.value])
const navTargets = ['features', 'workflow', 'pipeline', 'models', 'download', 'docs']

const featureIcons = [Sparkles, Film, UserCheck, ShieldCheck, Layers, Zap]

const editions = computed<Edition[]>(() =>
  t.value.editions.map(([id, name, label, desc, specs, recommended, status]) => ({
    id,
    name,
    label,
    desc,
    specs: [...specs],
    recommended,
    status,
  })),
)

const activeModelGroup = computed(() => t.value.modelGroups[activeModelTab.value] ?? t.value.modelGroups[0])

const manualFile = computed(() => (lang.value === 'zh' ? '/doc/USER_MANUAL-zh_cn.md' : '/doc/USER_MANUAL-en.md'))

function toggleTheme() {
  theme.value = theme.value === 'light' ? 'dark' : 'light'
  document.documentElement.dataset.theme = theme.value
  try {
    localStorage.setItem('qs-site-theme', theme.value)
  } catch {
    // Theme switching still works when persistent storage is unavailable.
  }
}

function toggleLang() {
  const nextLang: Lang = lang.value === 'en' ? 'zh' : 'en'
  const targetPath = isDocPage.value
    ? nextLang === 'en'
      ? '/en/doc/'
      : '/doc/'
    : nextLang === 'en'
      ? '/en/'
      : '/'
  try {
    localStorage.setItem('qs-site-lang', nextLang)
  } catch {
    // Ignore storage errors
  }
  window.location.assign(`${targetPath}${window.location.hash}`)
}

function navHref(target: string) {
  const homePath = lang.value === 'en' ? '/en/' : '/'
  if (target === 'docs') return lang.value === 'en' ? '/en/doc/' : '/doc/'
  return isDocPage.value ? `${homePath}#${target}` : `#${target}`
}

function handleSectionNavClick(event: MouseEvent, target: string) {
  mobileMenuOpen.value = false
  if (target === 'docs' || isDocPage.value) return
  const el = document.getElementById(target)
  if (!el) return
  event.preventDefault()
  activeSection.value = target
  const top = el.getBoundingClientRect().top + window.scrollY - 72
  window.scrollTo({
    top,
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
  })
  history.replaceState(null, '', `#${target}`)
}

function makeSlug(text: string) {
  return text
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^\w\u4e00-\u9fa5-]/g, '')
}

function setupSectionTransitions() {
  sectionObserver?.disconnect()
  removeSectionScrollListener?.()

  if (isDocPage.value) return

  const sections = Array.from(document.querySelectorAll<HTMLElement>('.observe-section'))
  if (!sections.length) return

  const revealTargets = document.querySelectorAll<HTMLElement>(
    '.reveal-item',
  )
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
    sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          entry.target.classList.add('is-visible')
          sectionObserver?.unobserve(entry.target)
        })
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' },
    )
    revealTargets.forEach((target) => {
      target.classList.add('reveal-target')
      sectionObserver?.observe(target)
    })
  }

  const updateCurrentSection = () => {
    const triggerLine = window.innerHeight * 0.36
    let current = sections[0]?.id || 'features'

    for (const sec of sections) {
      const rect = sec.getBoundingClientRect()
      if (rect.top <= triggerLine) {
        current = sec.id
      } else {
        break
      }
    }

    activeSection.value = current
  }

  updateCurrentSection()
  window.addEventListener('scroll', updateCurrentSection, { passive: true })
  removeSectionScrollListener = () => {
    window.removeEventListener('scroll', updateCurrentSection)
  }
}

async function loadDoc() {
  if (!isDocPage.value) return

  docLoading.value = true
  docError.value = ''
  activeHeading.value = ''
  docSidebarDocked.value = false
  lastAutoScrolledTocId = ''
  removeTocScrollListener?.()
  removeTocScrollListener = null

  try {
    const response = await fetch(manualFile.value)
    if (!response.ok) throw new Error(`Failed to load manual: ${response.status}`)
    const markdown = await response.text()
    const rawHtml = await marked.parse(markdown)
    const parser = new DOMParser()
    const documentFragment = parser.parseFromString(`<article>${rawHtml}</article>`, 'text/html')
    const headings = Array.from(documentFragment.querySelectorAll('h2,h3'))
    const usedIds = new Map<string, number>()
    tocItems.value = headings.map((heading) => {
      const baseId = makeSlug(heading.textContent || '') || 'section'
      const count = usedIds.get(baseId) || 0
      usedIds.set(baseId, count + 1)
      const id = count ? `${baseId}-${count + 1}` : baseId
      heading.id = id
      return { id, text: heading.textContent || '', level: heading.tagName === 'H2' ? 2 : 3 }
    })
    docHtml.value = documentFragment.body.innerHTML
    await nextTick()
    requestAnimationFrame(setupTocHighlight)
    window.setTimeout(setupTocHighlight, 80)
    document.title =
      lang.value === 'zh'
        ? 'QualityScaler-Go 用户手册 | 安装、模型与故障排查'
        : 'QualityScaler-Go User Manual | Setup, models and troubleshooting'
  } catch (error) {
    docError.value = error instanceof Error ? error.message : 'Failed to load documentation.'
  } finally {
    docLoading.value = false
  }
}

function setupTocHighlight() {
  removeTocScrollListener?.()
  removeTocScrollListener = null
  lastAutoScrolledTocId = ''

  const headings = Array.from(document.querySelectorAll<HTMLElement>('.doc-content h2, .doc-content h3'))
  const updateDockState = () => {
    const footer = document.querySelector<HTMLElement>('.footer')
    docSidebarDocked.value = Boolean(footer && footer.getBoundingClientRect().top < window.innerHeight - 36)
  }

  if (!headings.length) {
    updateDockState()
    return
  }

  const updateActiveHeading = () => {
    updateDockState()

    let current = headings[0].id
    for (const heading of headings) {
      if (heading.getBoundingClientRect().top <= 120) {
        current = heading.id
      } else {
        break
      }
    }
    activeHeading.value = current
    if (lastAutoScrolledTocId !== current) {
      lastAutoScrolledTocId = current
      scrollTocToHeading(current)
    }
  }

  updateActiveHeading()
  window.addEventListener('scroll', updateActiveHeading, { passive: true })
  window.addEventListener('resize', updateActiveHeading, { passive: true })
  removeTocScrollListener = () => {
    window.removeEventListener('scroll', updateActiveHeading)
    window.removeEventListener('resize', updateActiveHeading)
  }
}

function scrollTocToHeading(id: string) {
  const sidebar = document.querySelector<HTMLElement>('.doc-sidebar')
  const link = sidebar?.querySelector<HTMLAnchorElement>(`a[href="#${CSS.escape(id)}"]`)
  if (!sidebar || !link) return

  const targetTop = link.offsetTop
  const maxScroll = sidebar.scrollHeight - sidebar.clientHeight
  if (targetTop < maxScroll) {
    sidebar.scrollTo({ top: targetTop, behavior: 'smooth' })
  }
}

onMounted(async () => {
  try {
    localStorage.setItem('qs-site-lang', lang.value)
  } catch {
    // Ignore storage errors
  }
  document.documentElement.lang = lang.value === 'zh' ? 'zh-CN' : 'en'

  await nextTick()
  setupSectionTransitions()

  if (window.matchMedia) {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: light)')
    const handleSystemThemeChange = (event: MediaQueryListEvent) => {
      try {
        const saved = localStorage.getItem('qs-site-theme')
        if (saved === 'light' || saved === 'dark') return
      } catch {
        // Ignore storage access errors and follow system theme
      }
      const nextTheme: Theme = event.matches ? 'light' : 'dark'
      theme.value = nextTheme
      document.documentElement.dataset.theme = nextTheme
    }
    mediaQuery.addEventListener('change', handleSystemThemeChange)
    removeSystemThemeListener = () => {
      mediaQuery.removeEventListener('change', handleSystemThemeChange)
    }
  }

  try {
    const response = await fetch('/version.json')
    if (response.ok) {
      const data = (await response.json()) as { version?: string }
      version.value = data.version || version.value
    }
  } catch {
    // Keep default version for local previews
  }

  await loadDoc()
})

watch(
  lang,
  () => {
    void loadDoc()
  },
  { flush: 'post' },
)

onBeforeUnmount(() => {
  removeTocScrollListener?.()
  removeSectionScrollListener?.()
  removeSystemThemeListener?.()
  sectionObserver?.disconnect()
})
</script>

<template>
  <div class="site-shell">
    <div class="ambient-backdrop" aria-hidden="true">
      <div class="ambient-glow ambient-glow-primary"></div>
      <div class="ambient-glow ambient-glow-secondary"></div>
      <div class="ambient-grid"></div>
    </div>

    <header class="nav-bar">
      <div class="nav-inner">
        <a
          class="brand"
          :href="isDocPage ? (lang === 'en' ? '/en/' : '/') : '#top'"
          aria-label="QualityScaler-Go home"
        >
          <img src="/miao.png" alt="" width="26" height="26" />
          <span class="brand-name">QualityScaler-Go</span>
          <span class="brand-version">{{ version }}</span>
        </a>

        <nav class="nav-links" aria-label="Main navigation">
          <a
            v-for="(item, index) in t.nav"
            :key="item"
            :href="navHref(navTargets[index])"
            :class="['nav-link', { 'is-current': !isDocPage && activeSection === navTargets[index] }]"
            @click="handleSectionNavClick($event, navTargets[index])"
          >
            {{ item }}
          </a>
          <a :href="trialUrl" target="_blank" rel="noreferrer" class="nav-link nav-link-external">
            <span>{{ t.trialNav }}</span>
            <ArrowUpRight :size="13" aria-hidden="true" />
          </a>
        </nav>

        <div class="nav-actions">
          <button
            class="icon-button"
            type="button"
            :aria-label="theme === 'light' ? t.themeDark : t.themeLight"
            :title="theme === 'light' ? t.themeDark : t.themeLight"
            @click="toggleTheme"
          >
            <Moon v-if="theme === 'light'" :size="16" aria-hidden="true" />
            <Sun v-else :size="16" aria-hidden="true" />
          </button>
          <button class="lang-button" type="button" @click="toggleLang">
            {{ lang === 'en' ? '中文' : 'EN' }}
          </button>
          <a class="nav-cta" :href="steamUrl" target="_blank" rel="noopener noreferrer">
            <span>{{ t.steam }}</span>
            <ArrowUpRight :size="14" aria-hidden="true" />
          </a>
          <button
            class="icon-button mobile-menu-btn"
            type="button"
            :aria-expanded="mobileMenuOpen"
            aria-label="Toggle navigation menu"
            @click="mobileMenuOpen = !mobileMenuOpen"
          >
            <X v-if="mobileMenuOpen" :size="18" aria-hidden="true" />
            <Menu v-else :size="18" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div v-if="mobileMenuOpen" class="mobile-drawer">
        <a
          v-for="(item, index) in t.nav"
          :key="item"
          :href="navHref(navTargets[index])"
          class="mobile-drawer-link"
          @click="handleSectionNavClick($event, navTargets[index])"
        >
          {{ item }}
        </a>
        <a :href="trialUrl" target="_blank" rel="noreferrer" class="mobile-drawer-link">
          {{ t.trialNav }}
          <ArrowUpRight :size="14" aria-hidden="true" />
        </a>
        <a :href="steamUrl" target="_blank" rel="noopener noreferrer" class="button button-primary mobile-drawer-cta">
          {{ home.steamAction }}
          <ArrowUpRight :size="15" aria-hidden="true" />
        </a>
      </div>
    </header>

    <main v-if="!isDocPage" id="top" class="main-content">
      <!-- HERO: Studio Split Stage -->
      <section class="hero-section">
        <div class="hero-grid">
          <div class="hero-copy">
            <div class="hero-eyebrow-row">
              <span class="studio-pill">
                <Cpu :size="13" aria-hidden="true" />
                <span>{{ t.heroBadge }}</span>
              </span>
            </div>

            <a class="steam-announce" :href="steamUrl" target="_blank" rel="noopener noreferrer">
              <span class="steam-announce-tag">{{ t.steamPill }}</span>
              <span class="steam-announce-text">{{ t.steamTitle }}</span>
              <ArrowRight :size="14" class="steam-announce-arrow" aria-hidden="true" />
            </a>

            <h1 class="hero-title">
              <span class="hero-title-main">{{ home.title }}</span>
              <span class="hero-title-sub">{{ home.subtitle }}</span>
            </h1>

            <p class="hero-summary">{{ home.summary }}</p>

            <div class="hero-actions">
              <a class="button button-primary" :href="steamUrl" target="_blank" rel="noopener noreferrer">
                <span>{{ home.steamAction }}</span>
                <ArrowUpRight :size="16" aria-hidden="true" />
              </a>
              <a class="button button-secondary" :href="trialUrl" target="_blank" rel="noopener noreferrer">
                <ArrowDownToLine :size="16" aria-hidden="true" />
                <span>{{ home.trialAction }}</span>
              </a>
            </div>

            <div class="telemetry-strip">
              <div v-for="[val, label] in t.stats" :key="val" class="telemetry-cell">
                <span class="telemetry-value">{{ val }}</span>
                <span class="telemetry-label">{{ label }}</span>
              </div>
            </div>
          </div>

          <div class="hero-visual">
            <ComparisonSlider
              :title="t.comparisonTitle"
              :caption="t.comparisonCaption"
              :before-label="t.comparisonBefore"
              :after-label="t.comparisonAfter"
              :hint="t.comparisonHint"
            />
            <TerminalShowcase
              :title="t.terminalTitle"
              :modes="t.terminalModes"
              :copy-label="t.copyCmd"
              :copied-label="t.copiedCmd"
            />
          </div>
        </div>
      </section>

      <!-- 01 / ARCHITECTURE -->
      <section id="features" class="section observe-section">
        <div class="section-header reveal-item">
          <div class="section-kicker">
            <span class="kicker-dot" aria-hidden="true"></span>
            <span>{{ t.featuresKicker }}</span>
          </div>
          <h2 class="section-title">{{ home.featuresTitle }}</h2>
          <div class="section-lead-group">
            <p v-for="para in home.featuresIntro" :key="para" class="section-lead">{{ para }}</p>
          </div>
        </div>

        <div class="bento-grid">
          <article
            v-for="([num, title, desc, badge], idx) in t.features"
            :key="num"
            class="bento-card reveal-item"
          >
            <div class="bento-card-top">
              <span class="bento-icon-wrap">
                <component :is="featureIcons[idx]" :size="18" aria-hidden="true" />
              </span>
              <span class="bento-badge">{{ badge }}</span>
            </div>
            <h3 class="bento-title">{{ title }}</h3>
            <p class="bento-desc">{{ desc }}</p>
            <span class="bento-index">{{ num }}</span>
          </article>
        </div>
      </section>

      <!-- 02 / WORKFLOW -->
      <section id="workflow" class="section observe-section">
        <div class="section-header reveal-item">
          <div class="section-kicker">
            <span class="kicker-dot" aria-hidden="true"></span>
            <span>{{ t.stepsKicker }}</span>
          </div>
          <h2 class="section-title">{{ t.stepsTitle }}</h2>
          <p class="section-lead">{{ t.stepsDesc }}</p>
        </div>

        <div class="workflow-grid">
          <article v-for="[num, title, desc] in t.steps" :key="num" class="workflow-card reveal-item">
            <div class="workflow-step-num">{{ num }}</div>
            <h3 class="workflow-title">{{ title }}</h3>
            <p class="workflow-desc">{{ desc }}</p>
          </article>
        </div>
      </section>

      <!-- 03 / EXECUTION MODES & PIPELINE -->
      <section id="pipeline" class="section observe-section">
        <div class="section-header reveal-item">
          <div class="section-kicker">
            <span class="kicker-dot" aria-hidden="true"></span>
            <span>{{ t.pipelineKicker }}</span>
          </div>
          <h2 class="section-title">{{ t.pipelineTitle }}</h2>
          <p class="section-lead">{{ t.pipelineDesc }}</p>
        </div>

        <div class="pipeline-flow-bar reveal-item">
          <div v-for="([num, title, sub], idx) in t.pipelineFlow" :key="num" class="pipeline-node">
            <div class="pipeline-node-head">
              <span class="pipeline-node-num">{{ num }}</span>
              <span class="pipeline-node-title">{{ title }}</span>
            </div>
            <span class="pipeline-node-sub">{{ sub }}</span>
            <ArrowRight v-if="idx < t.pipelineFlow.length - 1" :size="15" class="pipeline-arrow" aria-hidden="true" />
          </div>
        </div>

        <div class="pipeline-modes-grid">
          <article
            v-for="[code, title, desc, tags] in t.pipelineModes"
            :key="code"
            class="pipeline-mode-card reveal-item"
          >
            <span class="pipeline-mode-code">{{ code }}</span>
            <h3 class="pipeline-mode-title">{{ title }}</h3>
            <p class="pipeline-mode-desc">{{ desc }}</p>
            <div class="pipeline-mode-tags">
              <span v-for="tag in tags" :key="tag" class="spec-pill">{{ tag }}</span>
            </div>
          </article>
        </div>
      </section>

      <!-- 04 / MODEL REGISTRY -->
      <section id="models" class="section observe-section">
        <div class="section-header reveal-item">
          <div class="section-kicker">
            <span class="kicker-dot" aria-hidden="true"></span>
            <span>{{ t.modelsKicker }}</span>
          </div>
          <div class="models-header-row">
            <div>
              <h2 class="section-title">{{ t.modelsTitle }}</h2>
              <p class="section-lead">{{ t.modelsDesc }}</p>
            </div>
            <a
              class="button button-secondary button-compact"
              href="https://huggingface.co/lingxin07/QualityScaler-Go_models"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>{{ t.modelWeights }}</span>
              <ArrowUpRight :size="14" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div class="model-tabs reveal-item" role="tablist">
          <button
            v-for="([groupName], idx) in t.modelGroups"
            :key="groupName"
            type="button"
            role="tab"
            :aria-selected="activeModelTab === idx"
            :class="['model-tab', { active: activeModelTab === idx }]"
            @click="activeModelTab = idx"
          >
            {{ groupName }}
          </button>
        </div>

        <div class="model-grid reveal-item">
          <article
            v-for="[name, scale, desc] in activeModelGroup[1]"
            :key="name"
            class="model-card"
          >
            <div class="model-card-head">
              <h3 class="model-name">{{ name }}</h3>
              <span class="model-scale">{{ scale }}</span>
            </div>
            <p class="model-desc">{{ desc }}</p>
          </article>
        </div>
      </section>

      <!-- 05 / RELEASES & STEAM EDITION -->
      <section id="download" class="section observe-section">
        <div class="section-header reveal-item">
          <div class="section-kicker">
            <span class="kicker-dot" aria-hidden="true"></span>
            <span>{{ t.downloadKicker }}</span>
          </div>
          <h2 class="section-title">{{ home.editionsTitle }}</h2>
        </div>

        <!-- Steam Spotlight Card -->
        <div class="steam-spotlight reveal-item">
          <div class="steam-spotlight-main">
            <div class="steam-spotlight-badge">
              <span class="status-dot" aria-hidden="true"></span>
              <span>{{ t.steamEditionTitle }} · {{ t.steamEditionSubtitle }}</span>
            </div>
            <h3 class="steam-spotlight-heading">{{ t.steamTitle }}</h3>
            <p class="steam-spotlight-desc">{{ home.steamDesc }}</p>
            <p class="steam-spotlight-perks">{{ t.steamNoWatermark }}</p>
            <div class="steam-spotlight-actions">
              <a class="button button-primary" :href="steamUrl" target="_blank" rel="noopener noreferrer">
                <span>{{ home.steamAction }}</span>
                <ArrowUpRight :size="16" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div class="steam-branches-panel">
            <h4 class="steam-branches-title">{{ home.steamVersionsTitle }}</h4>
            <ol class="steam-steps-list">
              <li v-for="step in home.steamVersionSteps" :key="step">{{ step }}</li>
            </ol>
            <div class="steam-branch-list">
              <div v-for="branch in steamBranches" :key="branch.id" class="steam-branch-item">
                <code class="branch-id">{{ branch.id }}</code>
                <span class="branch-desc">{{ branch[lang] }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- GitHub Free Trial Hardware Editions -->
        <div class="trial-header reveal-item">
          <div>
            <h3 class="trial-heading">{{ t.runtimeTitle }}</h3>
            <p class="trial-sub">{{ home.trialDesc }}</p>
          </div>
          <a class="button button-secondary button-compact" :href="trialUrl" target="_blank" rel="noopener noreferrer">
            <span>{{ home.trialAction }}</span>
            <ArrowUpRight :size="14" aria-hidden="true" />
          </a>
        </div>

        <div class="editions-list">
          <article
            v-for="edition in editions"
            :key="edition.id"
            :class="['edition-row reveal-item', { 'is-recommended': edition.recommended }]"
          >
            <div class="edition-identity">
              <div class="edition-title-line">
                <h4>{{ edition.name }}</h4>
                <span v-if="edition.recommended" class="rec-badge">
                  <span class="status-dot" aria-hidden="true"></span>
                  {{ t.recommended }}
                </span>
                <span v-if="edition.status" class="status-badge">{{ edition.status }}</span>
              </div>
              <span class="edition-label">{{ edition.label }}</span>
            </div>

            <p class="edition-desc">{{ edition.desc }}</p>

            <div class="edition-specs">
              <span v-for="spec in edition.specs" :key="spec" class="spec-pill">{{ spec }}</span>
            </div>

            <div class="edition-action">
              <a
                :class="['button', edition.recommended ? 'button-primary' : 'button-secondary', 'button-compact']"
                :href="trialUrl"
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>{{ t.windowsTrial }}</span>
                <ArrowDownToLine :size="14" aria-hidden="true" />
              </a>
            </div>
          </article>
        </div>
      </section>

      <!-- 06 / DOCUMENTATION & OPEN SOURCE -->
      <section id="docs" class="section docs-section observe-section">
        <div class="dual-strip">
          <article class="strip-panel reveal-item">
            <div class="section-kicker">
              <span class="kicker-dot" aria-hidden="true"></span>
              <span>{{ t.docsKicker }}</span>
            </div>
            <h2 class="strip-title">{{ t.docsTitle }}</h2>
            <p class="strip-desc">{{ t.docsDesc }}</p>
            <div class="strip-actions">
              <a class="button button-secondary" :href="lang === 'en' ? '/en/doc/' : '/doc/'">
                <BookOpen :size="15" aria-hidden="true" />
                <span>{{ lang === 'zh' ? t.chineseManual : t.englishManual }}</span>
                <ArrowUpRight :size="14" aria-hidden="true" />
              </a>
            </div>
          </article>

          <article class="strip-panel reveal-item">
            <div class="section-kicker">
              <span class="kicker-dot" aria-hidden="true"></span>
              <span>{{ t.supportKicker }}</span>
            </div>
            <h2 class="strip-title">{{ t.supportTitle }}</h2>
            <p class="strip-desc">{{ t.supportDesc }}</p>
            <div class="strip-actions">
              <a class="button button-secondary" href="https://ko-fi.com/lingxin07" target="_blank" rel="noreferrer">
                <Heart :size="15" aria-hidden="true" />
                <span>{{ t.sponsor }}</span>
                <ArrowUpRight :size="14" aria-hidden="true" />
              </a>
            </div>
          </article>
        </div>
      </section>
    </main>

    <!-- USER MANUAL VIEW -->
    <main v-else class="doc-page">
      <aside :class="['doc-sidebar', { docked: docSidebarDocked }]">
        <a class="doc-back-link" :href="lang === 'en' ? '/en/' : '/'">
          ← {{ t.docBackHome }}
        </a>
        <nav aria-label="Documentation table of contents">
          <a
            v-for="item in tocItems"
            :key="item.id"
            :href="`#${item.id}`"
            :class="[`toc-h${item.level}`, { active: activeHeading === item.id }]"
          >
            {{ item.text }}
          </a>
        </nav>
      </aside>
      <article class="doc-content">
        <p v-if="docLoading" class="doc-state">{{ t.docLoading }}</p>
        <p v-else-if="docError" class="doc-state error">{{ docError }}</p>
        <div v-else v-html="docHtml"></div>
      </article>
    </main>

    <footer class="footer">
      <div class="footer-inner">
        <div class="footer-brand">
          <img src="/miao.png" alt="" width="20" height="20" />
          <span class="footer-brand-name">QualityScaler-Go</span>
          <span class="footer-meta">MIT License · Local AI Super-Resolution</span>
        </div>
        <div class="footer-links">
          <a :href="steamUrl" target="_blank" rel="noopener noreferrer">
            <span>{{ t.steam }}</span>
            <ArrowUpRight :size="13" aria-hidden="true" />
          </a>
          <a :href="lang === 'en' ? '/en/doc/' : '/doc/'">
            <span>{{ lang === 'zh' ? t.chineseManual : t.englishManual }}</span>
          </a>
          <a href="https://github.com/Ling0727-ai/QualityScaler-go" target="_blank" rel="noreferrer">
            <span>{{ t.source }}</span>
            <ArrowUpRight :size="13" aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  </div>
</template>
