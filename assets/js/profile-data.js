"use strict";

// 页面内容统一在这里维护。项目进度、参数和实测条件以 foc-joint-servo 仓库的 docs/test-log.md 为准。
// 证据等级：bench = 台架实测，host = 主机单测（未上板），plan = 计划。
window.PROFILE_DATA = {
  meta: {
    handle: "liucoder317",
    role: "电机控制 / 嵌入式软件工程师",
    status: "求职中：嵌入式软件 · 电机控制",
    tagline: "我用 STM32G431 和纯 C 编写单关节 FOC 伺服驱动器。20 kHz 电流环和 1 kHz 速度环均已通过台架验证。",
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
      "在 24 V 裸轴测试中，电机从静止加速到 500 rpm，超调 7.33%。我用串口记录转速、电流和母线电压，用 Python 复核波形。位置环和经典 CAN 正在集成。",
    ],
    chips: ["STM32G431", "纯 C FOC", "SPI / ABZ", "Classic CAN", "Python"],
    // 首屏右侧的实测证据卡，图片取自 evidence.gallery 的第 galleryIndex 张。
    heroEvidence: {
      label: "台架实测",
      title: "速度阶跃 · 0 → 500 rpm",
      preview: "assets/images/foc/speed-response.svg",
      galleryIndex: 0,
      stats: [
        { value: "7.33%", label: "速度超调" },
        { value: "24.24 V", label: "母线峰值" },
        { value: "13.48 µs", label: "控制链峰值" },
      ],
      note: "24 V 裸轴 · 256 帧 · 无故障、无丢帧。放大查看转速、q 轴电流和母线电压。",
    },
    kpis: [
      { value: "604.2 Hz", label: "锁轴电流环带宽", note: "14 点扫频，最坏相位裕度 83.9°", level: "bench" },
      { value: "3.47%", label: "锁轴 +1 A 阶跃超调", note: "死区前馈与 PI 重整定后，上升 0.55 ms", level: "bench" },
      { value: "13.82 µs", label: "速度闭环与再生测试峰值", note: "ADC 触发至写完三路 CCR，超时 0 次", level: "bench" },
      { value: "26.79 V", label: "裸轴减速时的母线峰值", note: "24 V 供电，1000 → 0 rpm", level: "bench" },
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
        { value: "3.47%", label: "超调（原 12.58%）" },
        { value: "0.55 ms", label: "上升（原 1.55 ms）" },
      ],
      galleryIndex: 2,
    },
    {
      code: "02",
      title: "接入速度环后，控制链超过 14 µs",
      problem: "在 200 rpm 裸轴测试中，从 ADC 触发到写完三路 PWM 比较寄存器，峰值达到 15.75 µs。",
      analysis: "查看链接映射和反汇编后发现，写寄存器前要多次跳回 Flash 计算正余弦和更新占空比，常用路径里还保留着 64 位软件除法。",
      fix: "合并正余弦计算，把计算和占空比更新移入 CCMRAM，把低频分支移出。复测 200 rpm，再覆盖速度阶跃和再生限流工况。",
      results: [
        { value: "13.48 µs", label: "200 rpm 峰值" },
        { value: "13.82 µs", label: "整轮测试峰值" },
        { value: "0 次", label: "控制链超时" },
      ],
      galleryIndex: 0,
    },
    {
      code: "03",
      title: "不接外部仪器，测出电流环伯德图",
      problem: "手上没有频响分析仪，只看阶跃响应无法确认电流环带宽和稳定裕度。",
      analysis: "电流在过零附近时，死区非线性会让扫频结果失真，所以扫频信号不能穿过零点。",
      fix: "在快环里注入 50～2000 Hz 共 14 个频点的小信号，用正交解调算出每个频点的幅值和相位。电流偏置在 0.6 A，避开过零区。数据从串口导出，用 Python 画图并和离散模型对比。",
      results: [
        { value: "604.2 Hz", label: "闭环 -3 dB 带宽" },
        { value: "-5.7%", label: "与模型偏差" },
        { value: "83.9°", label: "最坏相位裕度" },
      ],
      galleryIndex: 1,
    },
  ],
  flagship: {
    name: "foc-joint-servo",
    subtitle: "单关节 FOC 伺服驱动器 · 纯 C · 不用 MCSDK",
    repoUrl: "https://github.com/liucoder317/foc-joint-servo",
    license: "MIT",
    status: "裸轴速度闭环已验证 · 位置环与 CAN 集成中",
    summary: "STM32G431 驱动 42EM64 永磁同步电机。启动时通过 SPI 读取绝对角度，运行时用 ABZ 反馈位置和转速。20 kHz 电流环执行矢量控制，1 kHz 速度环根据速度误差调节转矩电流。已验证双向跟踪、减速回馈和故障锁存。",
    architectureImage: {
      src: "assets/images/foc/foc_system_architecture.svg",
      title: "系统架构 · 初始设计",
      caption: "图中包含规划功能，当前实测范围见下方路线图和测试日志",
      alt: "单关节 FOC 架构图，展示 STM32 固件分层、三相功率级、采样、保护及通信链路",
    },
    hardwareSpecs: [
      { label: "驱动板", value: "STM32G431CBU6（170 MHz），FD6288T 栅极驱动，60 V MOSFET，三路 5 mΩ 下桥采样电阻加片内运放，SIT1050T CAN 收发器，母线 18～38 V。" },
      { label: "电机", value: "42EM64 永磁同步电机，24 V / 4 A / 0.15 N·m / 4000 rpm，4 对极。KTH7823 编码器同时提供 SPI 绝对角和 1024 线 ABZ 增量信号。台架辨识 R ≈ 0.32 Ω，L ≈ 350 µH。" },
    ],
    layers: [
      { path: "firmware/Core/", description: "CubeMX 生成的初始化和中断入口，main.c 只做调用" },
      { path: "firmware/bsp/", description: "板级驱动：PWM、ADC、比较器过流、编码器、临界区和栈水位统计" },
      { path: "firmware/servo/", description: "状态机、故障锁存、录波和扫频数据导出，不依赖 HAL" },
      { path: "firmware/foc/", description: "坐标变换、SVPWM、死区补偿、PI、扫频、编码器和速度 PI，不依赖 HAL，可在电脑上单测" },
      { path: "common/can_proto/", description: "CAN 帧编解码和 CiA 402 状态机，不依赖 HAL，主机和 MCU 共用" },
    ],
    // 已验证阶段以公开测试日志为准。状态使用 done、active 或 planned。
    roadmap: [
      { code: "M0", status: "done", label: "工程骨架、CubeMX / Keil 工程、时钟和心跳灯" },
      { code: "M1", status: "done", label: "20 kHz 中心对齐 PWM 和 500 ns 死区，ADC 同步采样和零偏校准，母线过欠压和两级过流保护" },
      { code: "M2", status: "done", label: "Clarke / Park / SVPWM，开环 VF 带电机正反转" },
      { code: "M3", status: "done", label: "锁轴电流环：抗积分饱和、参数辨识和死区补偿、快环优化、片内扫频伯德图" },
      { code: "M4", status: "done", label: "有感速度环在 24 V 裸轴下通过验证，覆盖 ±200 rpm、500 rpm 阶跃与 1000 rpm 减速" },
      { code: "M5", status: "active", label: "集成位置环、经典 CAN（500 kbps）、命令超时和安全再使能，待上板验证" },
      { code: "M6", status: "planned", label: "CANopen 最小子集，或双板 CAN 断线和拥塞测试，二选一" },
    ],
    docLinks: [
      { label: "仓库主页", url: "https://github.com/liucoder317/foc-joint-servo" },
      { label: "测试日志", url: "https://github.com/liucoder317/foc-joint-servo/blob/main/docs/test-log.md" },
      { label: "速度阶跃 CSV", url: "https://github.com/liucoder317/foc-joint-servo/blob/main/docs/assets/m4_speed_step_500rpm.csv" },
      { label: "架构设计", url: "https://github.com/liucoder317/foc-joint-servo/blob/main/docs/architecture.md" },
      { label: "安全设计", url: "https://github.com/liucoder317/foc-joint-servo/blob/main/docs/safety.md" },
      { label: "CAN 协议", url: "https://github.com/liucoder317/foc-joint-servo/blob/main/docs/can_bus_protocol_v1.md" },
    ],
  },
  evidence: {
    // [测试项, 结果, 证据等级]
    benchTable: [
      ["速度阶跃", "24 V 裸轴，0 → 500 rpm，超调 7.33%。256 帧无故障、无丢帧，本次控制链峰值 13.48 µs", "bench"],
      ["再生限流", "验证 27 V 介入、26 V 退出的滞回逻辑。另测裸轴 1000 → 0 rpm 减速，母线峰值 26.79 V", "bench"],
      ["速度闭环时序", "速度闭环与再生测试中，ADC 触发到写完三路 CCR 的峰值为 13.82 µs，超时 0 次。主栈峰值 1008 B / 2560 B（含串口导出）", "bench"],
      ["PWM 与死区", "20 kHz 中心对齐，死区设定 500 ns，I-V 拟合反推有效死区约 455 ns", "bench"],
      ["故障保护", "验证母线过欠压、超速和堵转故障锁存。硬件比较器只覆盖 W 相单向过流，软件检查三相双向电流", "bench"],
      ["抗积分饱和", "电压限幅 0.35 V 时给 1.4 A 指令，连续 223 拍饱和，输出钳在 0.350 V，积分不再累积", "bench"],
      ["电机参数辨识", "8 点正反向 I-V 拟合 R² = 0.9997，R ≈ 0.32 Ω；阶跃积分辨识 L ≈ 350 µH", "bench"],
      ["1 A 电流阶跃", "锁轴上升时间 0.55 ms，超调 3.47%，与离散模型的 RMSE 为 0.0214 A", "bench"],
      ["电流环频响", "锁轴闭环带宽 604.2 Hz（模型 640.9 Hz），开环穿越 533.5 Hz，最坏相位裕度 83.9°", "bench"],
      ["锁轴时序", "电流阶跃时控制链峰值 7.95 µs，扫频时峰值 9.92 µs", "bench"],
      ["编码器接入", "手转时 SPI 与 ABZ 计数比 15.997（理论 16），两路方向一致", "bench"],
      ["单元测试", "M4.3 记录的 91 项主机测试全部通过，覆盖控制算法 35 项、伺服逻辑 48 项、CAN 协议 8 项", "host"],
      ["CAN 协议与 CiA 402", "帧编解码和状态迁移已完成并单测，尚未上板联调", "host"],
    ],
    gallery: [
      {
        src: "assets/images/foc/m4_3_speed_step_500rpm.svg",
        title: "0 → 500 rpm 速度阶跃",
        caption: "24 V 裸轴，速度超调 7.33%，母线峰值 24.24 V。图中 146 ms 表示记录末尾连续保持在目标 ±5% 内的时长。",
        alt: "500 rpm 速度阶跃实测，转速峰值约 537 rpm，附 q 轴电流和母线电压波形",
      },
      {
        src: "assets/images/foc/m3_current_bode.svg",
        title: "电流环伯德图",
        caption: "24 V 锁轴，50～2000 Hz 实测与离散模型对比，闭环带宽 604.2 Hz，最坏相位裕度 83.9°",
        alt: "电流环闭环幅频与相频伯德图，实测曲线与离散模型曲线基本重合",
      },
      {
        src: "assets/images/foc/m3_step_dt_comp.svg",
        title: "死区补偿后的 1 A 阶跃",
        caption: "按实测 R、L 整定并加死区前馈后，上升时间 0.55 ms，超调 3.47%",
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
      "速度闭环只验证了 24 V 裸轴工况。带载制动、定量抗扰和高速反转仍待测试。",
      "13.82 µs 只统计到写完三路 CCR。速度环和录波同拍时，完整中断的最大脉宽仍待测量。",
      "位置环和经典 CAN 正在集成，尚未完成三板联调。",
      "两路 ADC 并行转换的窗口有重叠（ST 勘误 ES0431 §2.5.11），空载电流噪声约 ±0.05 A。",
      "栅极驱动后级的实际死区还没用示波器测，目前由 I-V 拟合反推，约 455 ns。",
      "串口以 921600 bps 导出数据时偶尔错一个字节，验收脚本能检出并拒收这组数据。",
    ],
  },
  stack: [
    { label: "语言与平台", items: ["C11", "STM32G4 / F4 / F1", "Python（数据处理和画图）"] },
    { label: "外设", items: ["TIM1 互补 PWM 与死区", "ADC 注入组同步采样", "片内运放", "比较器 + DAC 硬件过流", "正交编码器", "SPI 编码器", "Classic CAN", "UART"] },
    { label: "工具", items: ["Keil MDK (AC6)", "STM32CubeMX", "GCC 主机单测", "Cppcheck", "Git", "逻辑分析仪", "PCAN-USB", "可调限流电源"] },
    { label: "正在学", items: ["位置环与 CAN 联调", "FreeRTOS", "CANopen / CiA 402"] },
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
