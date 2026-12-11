"use strict";

// 页面内容统一在这里维护。项目进度、参数和实测条件以 foc-joint-servo 仓库的 docs/test-log.md 为准。
// 证据等级：bench = 台架实测，host = 主机单测（未上板），plan = 计划。
window.PROFILE_DATA = {
  meta: {
    handle: "liucoder317",
    role: "电机控制 / 嵌入式软件工程师",
    status: "求职中：嵌入式软件 · 电机控制",
    tagline: "从零手写 STM32 单关节 FOC 伺服驱动。电流环已在 24 V 永磁同步电机上完成实测验收，目前在做速度环。",
  },
  nav: [
    { id: "overview", label: "概览" },
    { id: "cases", label: "调试案例" },
    { id: "flagship", label: "项目" },
    { id: "evidence", label: "实测数据" },
    { id: "stack", label: "技术栈" },
    { id: "projects", label: "更多项目" },
    { id: "contact", label: "联系" },
  ],
  overview: {
    paragraphs: [
      "不用 MCSDK。FOC 算法、保护状态机和 CAN 协议库都用纯 C 编写，不依赖 HAL，可以在电脑上跑单元测试。页面上的性能数字都来自台架实测，测试条件和原始记录在项目仓库的测试日志里。",
    ],
    chips: ["STM32G431", "纯 C FOC", "电流环 604 Hz", "硬件过流封波", "Classic CAN"],
    // 首屏右侧的实测证据卡，图片取自 evidence.gallery 的第 galleryIndex 张。
    heroEvidence: {
      label: "台架实测",
      title: "电流环伯德图：实测与模型对比",
      galleryIndex: 0,
      stats: [
        { value: "604 Hz", label: "闭环带宽" },
        { value: "641 Hz", label: "离散模型" },
        { value: "84°", label: "相位裕度" },
      ],
      note: "24 V 锁轴，片内注入 50～2000 Hz 共 14 个频点测得。",
    },
    kpis: [
      { value: "604 Hz", label: "电流环闭环带宽", note: "模型预测 641 Hz，偏差 6%", level: "bench" },
      { value: "12.6% → 3.5%", label: "1 A 阶跃超调（死区补偿前后）", note: "上升时间 1.55 ms → 0.55 ms", level: "bench" },
      { value: "17.2 → 8.0 µs", label: "20 kHz 快环耗时（优化前后）", note: "扫频时峰值 9.9 µs，周期 50 µs", level: "bench" },
      { value: "+6 A 封波", label: "比较器硬件过流保护", note: "软件 ±3 A 兜底，故障锁存", level: "bench" },
    ],
  },
  // 三个“问题 → 原因 → 做法 → 结果”的调试案例。galleryIndex 指向 evidence.gallery，留空则不显示图。
  cases: [
    {
      code: "01",
      title: "死区补偿反而让电流在零点自激",
      problem: "加上死区补偿后，电流指令为 0 时实际电流被拉偏到 -0.17 A，并在零点附近来回抖。",
      analysis: "第一版按实测电流决定补偿量，过零附近按 0.22 V / 0.08 A 线性过渡。电流往哪边偏，补偿就把它往哪边推，相当于在回路里串了一个约 -3.7 Ω 的负电阻，形成正反馈。",
      fix: "改用指令电流判断补偿方向（纯前馈）。再用阶跃积分辨识出实际相电感约 350 µH，资料标称是 80 µH，按实测 R、L 重新整定 PI。",
      results: [
        { value: "±0.01 A", label: "零点稳态" },
        { value: "3.5%", label: "超调（原 12.6%）" },
        { value: "0.55 ms", label: "上升（原 1.55 ms）" },
      ],
      galleryIndex: 1,
    },
    {
      code: "02",
      title: "快环耗时从 17.2 µs 压到 8.0 µs",
      problem: "20 kHz 快环之后还要加编码器解算和外环，原来单次耗时 17.2 µs，余量不够。",
      analysis: "中断入口调用了两次 HAL_ADC_IRQHandler，矢量限幅用了 hypotf，代码从 Flash 取指还有等待周期。",
      fix: "中断里直接读写寄存器；限幅改成平方比较；开 LTO 和 Flash 预取；快环和过流中断放进零等待的 CCMRAM。同时把中断分三级，常规临界区用 BASEPRI，硬件过流中断任何时候都能进。",
      results: [
        { value: "7.95 µs", label: "阶跃时峰值（降 54%）" },
        { value: "9.92 µs", label: "扫频时峰值" },
        { value: "808 B", label: "主栈峰值 / 2 KB" },
      ],
      galleryIndex: null,
    },
    {
      code: "03",
      title: "不接外部仪器，测出电流环伯德图",
      problem: "手上没有频响分析仪，只看阶跃响应无法确认电流环带宽和稳定裕度。",
      analysis: "电流在过零附近时，死区非线性会让扫频结果失真，所以扫频信号不能穿过零点。",
      fix: "在快环里注入 50～2000 Hz 共 14 个频点的小信号，用正交解调算出每个频点的幅值和相位。电流偏置在 0.6 A，避开过零区。数据从串口导出，用 Python 画图并和离散模型对比。",
      results: [
        { value: "604 Hz", label: "闭环 -3 dB 带宽" },
        { value: "-5.7%", label: "与模型偏差" },
        { value: "84°", label: "相位裕度" },
      ],
      galleryIndex: 0,
    },
  ],
  flagship: {
    name: "foc-joint-servo",
    subtitle: "单关节 FOC 伺服驱动器 · 纯 C · 不用 MCSDK",
    repoUrl: "https://github.com/liucoder317/foc-joint-servo",
    license: "MIT",
    status: "电流环已验收 · 速度环开发中",
    summary: "用 STM32G431 驱动板带一台 42EM64 永磁同步电机（24 V，4 对极），做一个能通过 CAN 接收指令的单关节伺服驱动器。FOC、保护状态机和 CAN 协议都是纯 C 手写。目前完成了锁轴电流环的调试和验收，正在做有感速度环。",
    architectureImage: {
      src: "assets/images/foc/foc_system_architecture.svg",
      title: "系统架构",
      caption: "固件分层，以及功率、采样、保护和通信链路",
      alt: "单关节 FOC 架构图，展示 STM32 固件分层、三相功率级、采样、保护及通信链路",
    },
    hardwareSpecs: [
      { label: "驱动板", value: "STM32G431CBU6（170 MHz），FD6288T 栅极驱动，60 V MOSFET，三路 5 mΩ 下桥采样电阻加片内运放，SIT1050T CAN 收发器，母线 18～38 V。" },
      { label: "电机", value: "42EM64 永磁同步电机，24 V / 4 A / 0.15 N·m / 4000 rpm，4 对极。带 SPI 绝对值（KTH7823）和 1024 线 ABZ 两路编码器。台架辨识 R ≈ 0.32 Ω，L ≈ 350 µH。" },
    ],
    layers: [
      { path: "firmware/Core/", description: "CubeMX 生成的初始化和中断入口，main.c 只做调用" },
      { path: "firmware/bsp/", description: "板级驱动：PWM、ADC、比较器过流、编码器、临界区和栈水位统计" },
      { path: "firmware/servo/", description: "状态机、故障锁存、录波和扫频数据导出，不依赖 HAL" },
      { path: "firmware/foc/", description: "坐标变换、SVPWM、死区补偿、PI、扫频、编码器和速度 PI，不依赖 HAL，可在电脑上单测" },
      { path: "common/can_proto/", description: "CAN 帧编解码和 CiA 402 状态机，不依赖 HAL，主机和 MCU 共用" },
    ],
    // 里程碑与项目 README 同步。状态使用 done、active 或 planned。
    roadmap: [
      { code: "M0", status: "done", label: "工程骨架、CubeMX / Keil 工程、时钟和心跳灯" },
      { code: "M1", status: "done", label: "20 kHz 中心对齐 PWM 和 500 ns 死区，ADC 同步采样和零偏校准，母线过欠压和两级过流保护" },
      { code: "M2", status: "done", label: "Clarke / Park / SVPWM，开环 VF 带电机正反转" },
      { code: "M3", status: "done", label: "锁轴电流环：抗积分饱和、参数辨识和死区补偿、快环优化、片内扫频伯德图" },
      { code: "M4", status: "active", label: "有感速度环：编码器接线和方向已实测；编码器模块和旋转电流环代码已完成，待上板" },
      { code: "M5", status: "planned", label: "位置环、CiA 402 状态机、CAN 指令和超时保护，之后加 MIT 阻抗模式" },
      { code: "M6", status: "planned", label: "CANopen 最小子集，或双板 CAN 断线和拥塞测试，二选一" },
    ],
    docLinks: [
      { label: "仓库主页", url: "https://github.com/liucoder317/foc-joint-servo" },
      { label: "测试日志", url: "https://github.com/liucoder317/foc-joint-servo/blob/main/docs/test-log.md" },
      { label: "架构设计", url: "https://github.com/liucoder317/foc-joint-servo/blob/main/docs/architecture.md" },
      { label: "安全设计", url: "https://github.com/liucoder317/foc-joint-servo/blob/main/docs/safety.md" },
      { label: "CAN 协议", url: "https://github.com/liucoder317/foc-joint-servo/blob/main/docs/can_bus_protocol_v1.md" },
    ],
  },
  evidence: {
    // [测试项, 结果, 证据等级]
    benchTable: [
      ["PWM 与死区", "20 kHz 中心对齐，死区设定 500 ns，I-V 拟合反推有效死区约 455 ns", "bench"],
      ["母线和过流保护", "欠压 18 V、过压 32 V；比较器 +6 A 硬件封波，软件 ±3 A 兜底；注入故障后立即关 PWM 并锁存", "bench"],
      ["抗积分饱和", "电压限幅 0.35 V 时给 1.4 A 指令，连续 223 拍饱和，输出钳在 0.350 V，积分不再累积", "bench"],
      ["电机参数辨识", "8 点正反向 I-V 拟合 R² = 0.9997，R ≈ 0.32 Ω；阶跃积分辨识 L ≈ 350 µH", "bench"],
      ["1 A 电流阶跃", "上升 0.55 ms，超调 3.5%，与离散模型的 RMSE 为 0.021 A", "bench"],
      ["电流环频响", "闭环带宽 604 Hz（模型 641 Hz），开环穿越 534 Hz，相位裕度 84°", "bench"],
      ["快环耗时与栈", "快环峰值 7.95～9.92 µs；主栈峰值 808 B / 2048 B", "bench"],
      ["编码器接入", "手转时 SPI 与 ABZ 计数比 15.997（理论 16），两路方向一致", "bench"],
      ["单元测试", "控制算法、状态机、CAN 协议在电脑上编译运行，-Wall -Wextra -Werror 零警告，M4.1 时 54 项全部通过", "host"],
      ["CAN 协议与 CiA 402", "帧编解码和状态迁移已完成并单测，尚未上板联调", "host"],
    ],
    gallery: [
      {
        src: "assets/images/foc/m3_current_bode.svg",
        title: "电流环伯德图",
        caption: "24 V 锁轴，50～2000 Hz 实测与离散模型对比：闭环带宽 604 Hz，相位裕度 84°",
        alt: "电流环闭环幅频与相频伯德图，实测曲线与离散模型曲线基本重合",
      },
      {
        src: "assets/images/foc/m3_step_dt_comp.svg",
        title: "死区补偿后的 1 A 阶跃",
        caption: "按实测 R、L 整定并加死区前馈后：上升 0.55 ms，超调 3.5%",
        alt: "24 V 锁轴 1 A 电流阶跃响应与离散模型叠图",
      },
      {
        src: "assets/images/foc/iv_deadtime_fit.svg",
        title: "8 点 I-V 拟合",
        caption: "分离出相电阻 0.317 Ω 和死区压降 0.29 V，R² = 0.9997",
        alt: "8 点正反向稳态电流电压拟合图，过零处可见死区截距",
      },
      {
        src: "assets/images/foc/m3_step_sat035v.svg",
        title: "电压限幅与抗积分饱和",
        caption: "0.35 V 限幅下给 1.4 A 指令，连续 223 拍饱和，输出稳定在限幅值",
        alt: "电压限幅与抗饱和测试波形，输出电压平台贴合 0.35 V",
      },
      {
        src: "assets/images/foc/m1_pwm_6ch_adc_sync.png",
        title: "PWM 与 ADC 采样时刻",
        caption: "逻辑分析仪：6 路互补 PWM，采样脉冲对齐下桥导通中点",
        alt: "逻辑分析仪显示六路互补 PWM 与采样脉冲对齐在下桥中点",
      },
      {
        src: "assets/images/foc/m2_4_vf_openloop_watch.png",
        title: "开环 VF 带电机运行",
        caption: "24 V 带 42EM64 开环运行，三相电流之和误差 0.045 A",
        alt: "Keil Watch 窗口中的 VF 开环运行状态和三相电流读数",
      },
    ],
    knownBoundaries: [
      "电机还没有在闭环下旋转。速度环、位置环和 CAN 联调在后续里程碑里。",
      "两路 ADC 并行转换的窗口有重叠（ST 勘误 ES0431 §2.5.11），空载电流噪声约 ±0.05 A。",
      "栅极驱动后级的实际死区还没用示波器测，目前由 I-V 拟合反推，约 455 ns。",
      "串口以 921600 bps 导出数据时偶尔错一个字节，验收脚本能检出并拒收这组数据。",
    ],
  },
  stack: [
    { label: "语言与平台", items: ["C11", "STM32G4 / F4 / F1", "Python（数据处理和画图）"] },
    { label: "外设", items: ["TIM1 互补 PWM 与死区", "ADC 注入组同步采样", "片内运放", "比较器 + DAC 硬件过流", "正交编码器", "SPI 编码器", "Classic CAN", "UART"] },
    { label: "工具", items: ["Keil MDK (AC6)", "STM32CubeMX", "GCC 主机单测", "Cppcheck", "Git", "逻辑分析仪", "PCAN-USB", "可调限流电源"] },
    { label: "正在学", items: ["速度环和位置环", "FreeRTOS", "CANopen / CiA 402"] },
  ],
  // 添加步进电机驱动、CAN 网关或 BMS 等项目时，使用 { code, name, tag, status, repoUrl, summary }。
  moreProjects: [],
  contact: {
    githubUrl: "https://github.com/liucoder317",
    githubLabel: "github.com/liucoder317",
    // 填写愿意公开的真实邮箱即可启用邮件链接和复制按钮。
    email: "",
    // 可选地点，留空时隐藏。
    location: "",
    title: "在找嵌入式软件或电机控制岗位",
    note: "可以通过 GitHub 联系我，也可以直接在项目仓库提 issue。",
  },
};
