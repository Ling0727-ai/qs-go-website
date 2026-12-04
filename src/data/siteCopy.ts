export type Lang = 'en' | 'zh'
export type Theme = 'light' | 'dark'

export interface TerminalMode {
  id: string
  label: string
  cmd: string
  lines: string[]
}

export interface Edition {
  id: string
  name: string
  label: string
  desc: string
  specs: string[]
  recommended?: boolean
  status?: string
}

export interface SiteLocaleCopy {
  themeLight: string
  themeDark: string
  nav: string[]
  heroBadge: string
  heroStudioTag: string
  steam: string
  steamTitle: string
  steamPill: string
  trialNav: string
  trialBuild: string
  windowsTrial: string
  comparisonTitle: string
  comparisonCaption: string
  comparisonBefore: string
  comparisonAfter: string
  comparisonHint: string
  terminalTitle: string
  terminalModes: TerminalMode[]
  copyCmd: string
  copiedCmd: string
  stats: [string, string][]
  featuresKicker: string
  features: [string, string, string, string][]
  stepsKicker: string
  stepsTitle: string
  stepsDesc: string
  steps: [string, string, string][]
  pipelineKicker: string
  pipelineTitle: string
  pipelineDesc: string
  pipelineModes: [string, string, string, string[]][]
  pipelineFlow: [string, string, string][]
  modelsKicker: string
  modelsTitle: string
  modelsDesc: string
  modelWeights: string
  modelGroups: [string, [string, string, string][]][]
  downloadKicker: string
  trialTitle: string
  trialSubtitle: string
  steamEditionTitle: string
  steamEditionSubtitle: string
  steamNoWatermark: string
  runtimeTitle: string
  runtimeDesc: string
  recommended: string
  editions: [string, string, string, string, string[], boolean?, string?][]
  docsKicker: string
  docsTitle: string
  docsDesc: string
  englishManual: string
  chineseManual: string
  supportKicker: string
  supportTitle: string
  supportDesc: string
  source: string
  sponsor: string
  docLoading: string
  docBackHome: string
}

export const siteCopy: Record<Lang, SiteLocaleCopy> = {
  en: {
    themeLight: 'Switch to light theme',
    themeDark: 'Switch to dark theme',
    nav: ['Architecture', 'Workflow', 'Pipeline', 'Models', 'Releases', 'Manual'],
    heroBadge: 'MIT Open Source · 100% Local Inference',
    heroStudioTag: 'WINDOWS DESKTOP & WEBUI STUDIO',
    steam: 'Steam Full Version',
    steamTitle: 'QualityScaler-Go is now available on Steam',
    steamPill: 'NEW RELEASE',
    trialNav: 'GitHub Free Trial',
    trialBuild: 'Trial',
    windowsTrial: 'Windows trial',
    comparisonTitle: 'Spatial Detail Recovery',
    comparisonCaption: 'DIV2K 0801 · RealESR_Gx4 · 200% Output',
    comparisonBefore: 'ORIGINAL',
    comparisonAfter: 'RESTORED 4×',
    comparisonHint: 'Drag slider or use arrow keys to compare',
    terminalTitle: 'CLI & Standalone WebUI',
    terminalModes: [
      {
        id: 'webui',
        label: 'Standalone WebUI',
        cmd: 'QualityScaler-Go.exe --no-window --webui-addr 0.0.0.0:7746',
        lines: [
          '$ QualityScaler-Go.exe --no-window --webui-addr 0.0.0.0:7746',
          '[01/04] runtime    TensorRT · NVIDIA GeForce RTX 4090 ...... active',
          '[02/04] webui      http://0.0.0.0:7746/?token=qs_8f42a9 .... listening',
          '[03/04] pipeline   RealESR_Gx4 (FP16) · 1920×1080 -> 4K .... 18.4ms/tile',
          '[04/04] output     photo_RealESR_Gx4.png ................... committed',
        ],
      },
      {
        id: 'winget',
        label: 'Winget',
        cmd: 'winget install --id Ling0727.QualityScalerGo.Cuda',
        lines: [
          '$ winget install --id Ling0727.QualityScalerGo.Cuda',
          '[01/03] package    Ling0727.QualityScalerGo.Cuda ........... verified',
          '[02/03] provider   ONNX Runtime CUDA + OpenCV .............. extracted',
          '[03/03] binary     QualityScaler-Go.exe --server ........... ready',
        ],
      },
      {
        id: 'scoop',
        label: 'Scoop',
        cmd: 'scoop bucket add qualityscaler-go https://github.com/Ling0727-ai/qs-go-website && scoop install qualityscaler-go/qualityscaler-go-cuda',
        lines: [
          '$ scoop bucket add qualityscaler-go https://github.com/Ling0727-ai/qs-go-website',
          '$ scoop install qualityscaler-go/qualityscaler-go-cuda',
          '[01/02] manifest   qualityscaler-go-cuda (64bit) ........... linked',
          '[02/02] shim       QualityScaler-Go.exe .................... installed',
        ],
      },
    ],
    copyCmd: 'Copy command',
    copiedCmd: 'Copied',
    stats: [
      ['14', 'Pre-configured restoration & deblur models'],
      ['2× – 4×', 'Spatial resolution scaling factors'],
      ['FP16', 'Half-precision TensorRT & CUDA execution'],
      ['0 B', 'Cloud telemetry or external media upload'],
    ],
    featuresKicker: '01 / Architecture',
    features: [
      ['01', 'Image Super-Resolution', '2×, 3×, and 4× spatial enhancement powered by Real-ESRGAN, BSRGAN, and Real-CUGAN architectures.', '2x / 3x / 4x'],
      ['02', 'Video Stream Processing', 'Frame-accurate AI restoration via FFmpeg while preserving source audio streams, timecodes, and container metadata.', 'FFmpeg I/O'],
      ['03', 'Dedicated Face Restoration', 'Detect faces and restore facial details with RestoreFormer++, VQFR v2, or Face DAT, then blend results into the upscaled frame.', 'RestoreFormer++ / VQFR v2'],
      ['04', 'Resilient Backend Fallback', 'Automatic execution routing from TensorRT to ONNX CUDA and ONNX CPU ensures uninterrupted runs across hardware.', 'TRT -> CUDA -> CPU'],
      ['05', 'Asynchronous Batch Queue', 'Drop directories or multi-file selections to pipeline decoding, GPU inference, and disk encoding without blocking.', 'Multi-file'],
      ['06', 'FP16 Tensor Acceleration', 'Half-precision execution minimizes VRAM footprint and doubles tensor core throughput with negligible perceptual loss.', 'Half Precision'],
    ],
    stepsKicker: '02 / Workflow',
    stepsTitle: 'Three stages from source to master',
    stepsDesc: 'Zero cloud round-trips. Every frame stays on local storage.',
    steps: [
      ['01', 'Ingest Media', 'Drop individual images, video containers, or entire project directories into the local queue.'],
      ['02', 'Configure Runtime', 'Select the target neural architecture, scaling factor, tile dimensions, and execution provider.'],
      ['03', 'Commit Output', 'Run deterministic local inference and export restored assets directly to your file system.'],
    ],
    pipelineKicker: '03 / Execution Modes',
    pipelineTitle: 'Memory for velocity. Disk for recoverability.',
    pipelineDesc:
      'Stream decoded video frames directly through host memory for maximum throughput, or persist intermediate frames to disk when handling variable-frame-rate (VFR) media and long-running recoverable jobs.',
    pipelineModes: [
      ['MODE_A // MEMORY STREAM', 'Memory Pipeline', 'Zero intermediate frame files and minimal disk I/O overhead. Engineered as the fastest execution path for constant-frame-rate (CFR) video.', ['Fastest throughput', '0 GB temp storage', 'Optimal for CFR video']],
      ['MODE_B // PERSISTENT DISK', 'Disk Pipeline', 'File-backed frame staging designed for crash recovery, frame-level inspection, and strict variable-frame-rate (VFR) synchronization.', ['VFR compatible', 'Checkpoint resume', 'Inspectable frames']],
    ],
    pipelineFlow: [
      ['01', 'Demux & Decode', 'FFmpeg stream extraction'],
      ['02', 'Tensor Inference', 'Tiled GPU/CPU execution'],
      ['03', 'Spatial Blend', 'Tile & face reconstruction'],
      ['04', 'Mux & Encode', 'Audio & timecode sync'],
    ],
    modelsKicker: '04 / Model Registry',
    modelsTitle: '14 neural weights across 4 domains',
    modelsDesc: 'Select specialized weights tuned for photographic detail, 2D animation, facial structure, sensor noise, or motion blur.',
    modelWeights: 'Browse model weights on Hugging Face',
    modelGroups: [
      ['Photographic & General', [
        ['Real-ESRGAN x4', '4×', 'General photographic super-resolution'],
        ['BSRGAN x2', '2×', 'Degradation-aware real photo restoration'],
        ['BSRGAN x4', '4×', 'Heavy compression & artifact removal'],
        ['MSharpx4', '4×', 'High-acuity edge & texture sharpening'],
      ]],
      ['Animation & Illustration', [
        ['Real-ESRGAN Anime', '4×', 'Line art, cel animation & flat shading'],
        ['Real-CUGAN v3 x2', '2×', 'Conservative anime upscale & denoise'],
        ['Real-CUGAN v3 x3', '3×', 'Balanced 3× illustration restoration'],
        ['Real-CUGAN v3 x4', '4×', 'Maximum scale for 2D visual media'],
      ]],
      ['Facial Reconstruction', [
        ['RestoreFormer++', '1×', 'Default face restoration model with natural detail recovery'],
        ['VQFR v2', '1×', 'Face restoration with adjustable fidelity'],
        ['Face DAT', '4×', 'Dedicated facial super-resolution'],
      ]],
      ['Denoising & Deblurring', [
        ['SCUNet GAN', '1×', 'Perceptual blind camera noise removal'],
        ['SCUNet PSNR', '1×', 'High-fidelity structural denoising'],
        ['DeblurGAN v2', '1×', 'Motion & defocus blur compensation'],
        ['IRCNN', '1×', 'Iterative convolutional image restoration'],
      ]],
    ],
    downloadKicker: '05 / Releases',
    trialTitle: 'Free Trial',
    trialSubtitle: 'Download from GitHub',
    steamEditionTitle: 'Steam Full Version',
    steamEditionSubtitle: 'Available now',
    steamNoWatermark: 'No blind watermark · Automatic Steam updates · Branch switching',
    runtimeTitle: 'Free trial downloads by hardware',
    runtimeDesc: 'Choose a Windows trial package on GitHub Releases. The full runtime package lets you switch engines.',
    recommended: 'Default Choice',
    editions: [
      ['full', 'Full Runtime Package', 'Multi-engine runtime', 'Unified Windows package allowing live switching across all supported inference backends.', ['Engine switching', 'Auto fallback', 'Windows x64'], true],
      ['tensorrt', 'TensorRT GPU', 'Maximum NVIDIA throughput', 'Dedicated TensorRT execution provider compiled for modern Windows NVIDIA GPUs.', ['TensorRT', 'FP16 / CUDA', 'Windows x64'], false],
      ['cuda', 'ONNX CUDA', 'Standard NVIDIA GPU', 'CUDA-accelerated ONNX Runtime build for broad NVIDIA hardware compatibility.', ['ONNX CUDA', 'Windows x64'], false],
      ['cpu', 'ONNX CPU', 'Universal fallback', 'Pure CPU inference distribution for Windows workstations and supported Ubuntu environments.', ['CPU Only', 'Windows / Ubuntu'], false],
      ['directml', 'DirectML', 'Cross-vendor Windows GPU', 'DirectML hardware acceleration targeting AMD, Intel, and NVIDIA GPUs on Windows.', ['DirectML', 'Windows x64'], false, 'Pending'],
    ],
    docsKicker: '06 / Documentation',
    docsTitle: 'System manual & environment setup',
    docsDesc: 'Complete technical reference for CUDA, cuDNN, TensorRT provisioning, VRAM tiling budgets, and pipeline diagnostics.',
    englishManual: 'Read English Manual',
    chineseManual: '阅读中文手册',
    supportKicker: 'Open Source Sustainability',
    supportTitle: 'Support independent local AI tooling',
    supportDesc: 'QualityScaler-Go is maintained as an MIT-licensed open-source project. Sponsorship helps fund hardware testing and release maintenance.',
    source: 'GitHub Repository',
    sponsor: 'Sponsor via Ko-fi',
    docLoading: 'Loading documentation...',
    docBackHome: 'Back to Home',
  },
  zh: {
    themeLight: '切换浅色主题',
    themeDark: '切换深色主题',
    nav: ['核心架构', '工作流', '管线模式', '模型矩阵', '发行版本', '技术手册'],
    heroBadge: 'MIT 开源许可 · 纯本地推理',
    heroStudioTag: 'WINDOWS 桌面端与 WEBUI 工作室',
    steam: 'Steam 正式版',
    steamTitle: 'QualityScaler-Go 已在 Steam 上架',
    steamPill: '正式上架',
    trialNav: 'GitHub 免费试用版',
    trialBuild: '试用版',
    windowsTrial: 'Windows 试用版',
    comparisonTitle: '空域细节重建对比',
    comparisonCaption: '样本 DIV2K 0801 · RealESR_Gx4 · 200% 输出',
    comparisonBefore: '原始输入',
    comparisonAfter: '4× 超分重建',
    comparisonHint: '左右拖动滑块或使用方向键对比原图与重建效果',
    terminalTitle: 'CLI 与独立 WebUI 服务',
    terminalModes: [
      {
        id: 'webui',
        label: 'WebUI 独立服务',
        cmd: 'QualityScaler-Go.exe --no-window --webui-addr 0.0.0.0:7746',
        lines: [
          '$ QualityScaler-Go.exe --no-window --webui-addr 0.0.0.0:7746',
          '[01/04] 计算后端   TensorRT · NVIDIA GeForce RTX 4090 ...... 激活',
          '[02/04] 监听服务   http://0.0.0.0:7746/?token=qs_8f42a9 .... 就绪',
          '[03/04] 张量推理   RealESR_Gx4 (FP16) · 1920×1080 -> 4K .... 18.4ms/分块',
          '[04/04] 文件写入   photo_RealESR_Gx4.png ................... 完成',
        ],
      },
      {
        id: 'winget',
        label: 'Winget 安装',
        cmd: 'winget install --id Ling0727.QualityScalerGo.Cuda',
        lines: [
          '$ winget install --id Ling0727.QualityScalerGo.Cuda',
          '[01/03] 软件包     Ling0727.QualityScalerGo.Cuda ........... 校验通过',
          '[02/03] 运行时     ONNX Runtime CUDA + OpenCV .............. 解压完成',
          '[03/03] 启动入口   QualityScaler-Go.exe --server ........... 就绪',
        ],
      },
      {
        id: 'scoop',
        label: 'Scoop 安装',
        cmd: 'scoop bucket add qualityscaler-go https://github.com/Ling0727-ai/qs-go-website && scoop install qualityscaler-go/qualityscaler-go-cuda',
        lines: [
          '$ scoop bucket add qualityscaler-go https://github.com/Ling0727-ai/qs-go-website',
          '$ scoop install qualityscaler-go/qualityscaler-go-cuda',
          '[01/02] 清单链接   qualityscaler-go-cuda (64bit) ........... 已关联',
          '[02/02] 快捷入口   QualityScaler-Go.exe .................... 安装完成',
        ],
      },
    ],
    copyCmd: '复制命令',
    copiedCmd: '已复制',
    stats: [
      ['14', '内置超分、去噪与人脸重建模型权重'],
      ['2× – 4×', '空域分辨率无损放大倍率支持'],
      ['FP16', 'TensorRT 与 CUDA 半精度高速张量推理'],
      ['0 B', '云端上传或外部遥测数据收集'],
    ],
    featuresKicker: '01 / 核心架构',
    features: [
      ['01', '图像超分辨率重建', '基于 Real-ESRGAN、BSRGAN 与 Real-CUGAN 架构，支持 2×、3×、4× 空域细节增强。', '2x / 3x / 4x'],
      ['02', '视频流逐帧处理', '通过 FFmpeg 进行逐帧 AI 重建，完整保留源视频音轨、时间码与容器格式元数据。', 'FFmpeg I/O'],
      ['03', '专用人脸修复模型', '自动检测人脸区域，使用 RestoreFormer++、VQFR v2 或 Face DAT 修复面部细节，并融合回超分画面。', 'RestoreFormer++ / VQFR v2'],
      ['04', '多级计算后端兜底', '遵循 TensorRT -> ONNX CUDA -> ONNX CPU 的自动降级策略，确保在不同硬件环境下稳定运行。', 'TRT -> CUDA -> CPU'],
      ['05', '异步批量任务队列', '支持直接拖入目录或多文件队列，解耦解码、GPU 推理与磁盘写入，保持管线满载运行。', 'Batch Queue'],
      ['06', 'FP16 半精度加速', '利用 TensorRT FP16 半精度推理显著降低显存占用并成倍提升吞吐量，兼顾效率与画质。', 'Half Precision'],
    ],
    stepsKicker: '02 / 工作流',
    stepsTitle: '从源素材到母版输出仅需三步',
    stepsDesc: '无需漫长的云端上传与排队，每一帧数据始终留在你的本地存储中。',
    steps: [
      ['01', '导入媒体源', '将单张图像、视频文件或整个素材文件夹直接拖入本地处理队列。'],
      ['02', '配置推理管线', '按素材类型选择网络权重、放大倍率、显存分块大小及硬件执行后端。'],
      ['03', '本地导出成片', '执行确定性的本地张量推理，将超分修复后的高清媒体直接写入磁盘。'],
    ],
    pipelineKicker: '03 / 管线模式',
    pipelineTitle: 'Memory 追求极限吞吐，Disk 保障断点可恢复。',
    pipelineDesc:
      'QualityScaler-Go 支持将解码后的视频帧直接通过内存流传递以压榨极限速度，也支持将中间帧落盘以应对可变帧率（VFR）、超长视频断点续传与逐帧核验。',
    pipelineModes: [
      ['MODE_A // 内存直通流', 'Memory 内存管线', '不产生任何临时帧文件，大幅降低磁盘 I/O 开销，是常规恒定帧率（CFR）视频的最快执行路径。', ['最高吞吐路径', '0 GB 临时帧占用', 'CFR 恒定帧率首选']],
      ['MODE_B // 磁盘持久化', 'Disk 磁盘管线', '基于文件系统的中间帧暂存管线，支持任务中断恢复、逐帧结果排查，并完美兼容可变帧率（VFR）源视频。', ['兼容 VFR 可变帧率', '支持断点恢复', '可逐帧核验文件']],
    ],
    pipelineFlow: [
      ['01', '解复用与解码', 'FFmpeg 帧流提取'],
      ['02', '张量分块推理', 'GPU / CPU 并行计算'],
      ['03', '空域特征融合', '分块拼接与人脸回贴'],
      ['04', '重封装与编码', '音画同步与容器写入'],
    ],
    modelsKicker: '04 / 模型矩阵',
    modelsTitle: '覆盖 4 大修复维度的 14 款预置模型',
    modelsDesc: '针对纪实摄影、二次元动漫、面部五官、传感器噪点及运动模糊提供精细调校的神经网络权重。',
    modelWeights: '在 Hugging Face 查看模型权重',
    modelGroups: [
      ['真实摄影与通用增强', [
        ['Real-ESRGAN x4', '4×', '通用真实图像四倍超分重建'],
        ['BSRGAN x2', '2×', '针对真实退化图像的两倍细腻修复'],
        ['BSRGAN x4', '4×', '强力去除压缩伪影与四倍放大'],
        ['MSharpx4', '4×', '高锐度边缘与纹理细节强化'],
      ]],
      ['动漫与插画艺术', [
        ['Real-ESRGAN Anime', '4×', '针对线条艺术、赛璐璐动画与平涂优化'],
        ['Real-CUGAN v3 x2', '2×', '兼顾保留原有画风的动漫降噪与两倍放大'],
        ['Real-CUGAN v3 x3', '3×', '均衡的三倍二次元插画超分重建'],
        ['Real-CUGAN v3 x4', '4×', '面向二维视觉媒体的四倍极限超分'],
      ]],
      ['面部结构重建', [
        ['RestoreFormer++', '1×', '默认人脸修复模型，自然重建面部细节'],
        ['VQFR v2', '1×', '支持调节保真度的人脸修复模型'],
        ['Face DAT', '4×', '专用人脸超分辨率重建'],
      ]],
      ['降噪与去模糊', [
        ['SCUNet GAN', '1×', '感知导向的相机盲噪点去除'],
        ['SCUNet PSNR', '1×', '高信噪比结构保真图像降噪'],
        ['DeblurGAN v2', '1×', '运动模糊与失焦模糊补偿修复'],
        ['IRCNN', '1×', '迭代卷积图像退化复原网络'],
      ]],
    ],
    downloadKicker: '05 / 发行版本',
    trialTitle: '免费试用版',
    trialSubtitle: '从 GitHub 下载',
    steamEditionTitle: 'Steam 正式版',
    steamEditionSubtitle: '现已上架',
    steamNoWatermark: '无盲水印导出 · Steam 自动更新 · 分支自由切换',
    runtimeTitle: '免费试用版硬件安装包',
    runtimeDesc: '在 GitHub Releases 根据硬件选择 Windows 试用安装包。如需切换推理引擎，可选择 Full 全量安装包。',
    recommended: '推荐首选',
    editions: [
      ['full', 'Full 全量安装包', '多推理引擎动态切换', '集成完整运行时组件的 Windows 发行包，支持在可用推理引擎之间自由切换与自动兜底。', ['多引擎切换', '自动硬件检测', 'Windows x64'], true],
      ['tensorrt', 'TensorRT GPU', 'NVIDIA 极限吞吐', '专为 Windows 平台 NVIDIA 显卡编译的 TensorRT 高性能加速版本。', ['TensorRT', 'FP16 / CUDA', 'Windows x64'], false],
      ['cuda', 'ONNX CUDA', 'NVIDIA 通用加速', '通过 ONNX Runtime 调用 CUDA 的 Windows NVIDIA GPU 加速版本，兼容性更广。', ['ONNX CUDA', 'Windows x64'], false],
      ['cpu', 'ONNX CPU', '全平台通用兼容', '纯 CPU 推理版本，适用于任意 Windows 设备及受支持的 Ubuntu 发行版。', ['纯 CPU 推理', 'Windows / Ubuntu'], false],
      ['directml', 'DirectML', 'Windows 跨厂商 GPU', '面向兼容 Windows GPU（AMD / Intel / NVIDIA）的 DirectML 硬件加速版本。', ['DirectML', 'Windows x64'], false, '即将发布'],
    ],
    docsKicker: '06 / 技术文档',
    docsTitle: '用户手册与运行时环境配置',
    docsDesc: '涵盖 CUDA、cuDNN、TensorRT 环境部署、模型选型指南、显存分块预算及常见故障排查。',
    englishManual: '阅读英文手册 (EN)',
    chineseManual: '阅读中文手册 (ZH)',
    supportKicker: '开源持续维护',
    supportTitle: '支持独立本地 AI 工具的持续演进',
    supportDesc: 'QualityScaler-Go 以 MIT 协议开源。赞助可支持不同硬件平台的测试和版本维护。',
    source: 'GitHub 源码仓库',
    sponsor: '在 Ko-fi 赞助支持',
    docLoading: '正在加载文档...',
    docBackHome: '返回首页',
  },
}
