"use strict";

// 页面内容统一在这里维护。项目进度、参数和实测条件以项目仓库为准。
window.PROFILE_DATA = {
  meta: {
    docCode: "DOC // LIUCODER317-REV.26",
    handle: "liucoder317",
    role: "Embedded & Motor Control Engineer",
    status: "寻找嵌入式软件 / 电机控制机会",
    tagline: "专注 STM32 底层驱动、纯 C 手写 FOC 伺服控制与经典 CAN 通信，用硬件实测数据验证每一行控制代码。",
  },
  nav: [
    { id: "overview", label: "工程概览" },
    { id: "flagship", label: "核心项目 · FOC" },
    { id: "evidence", label: "实测证据与波形" },
    { id: "stack", label: "技术栈与实验台" },
    { id: "projects", label: "更多项目" },
    { id: "contact", label: "联系与链接" },
  ],
  overview: {
    paragraphs: [
      "在 STM32G4 / F4 / F1 上进行裸机与 HAL 固件开发。将硬件初始化、板级驱动、应用状态机、控制算法和通信拆分为 Core / bsp / servo / foc / comm 五层，控制算法与 HAL 解耦。",
      "磁场定向控制（FOC）采用纯 C 实现，不依赖 MCSDK。先用 GCC 完成零警告主机单测，再在 24 V 永磁同步电机（PMSM）台架上验收 VF 开环正反转，并记录同步采样与中断耗时。",
    ],
    kpis: [
      { value: "20 kHz / 500 ns", label: "中心对齐互补 PWM 与实测死区", note: "TIM1 · DTG=85" },
      { value: "11 / 11 PASS", label: "纯 C FOC 主机零警告单测", note: "gcc -Wall -Wextra -Werror" },
      { value: "12.75 µs", label: "VF 开环 20 kHz ISR 耗时", note: "25.5% 周期占比 · PB9 实测" },
      { value: "M0–M2 收官", label: "24 V 带载 PMSM 正反转验收", note: "当前推进 M3 电流环" },
    ],
  },
  flagship: {
    name: "foc-joint-servo",
    subtitle: "单关节 FOC 伺服驱动器 · Pure-C / Zero-MCSDK",
    repoUrl: "https://github.com/liucoder317/foc-joint-servo",
    license: "MIT",
    status: "M0–M2 VERIFIED · M3 WIP",
    summary: "基于 STM32G431CBU6 + 24 V PMSM 的单关节 FOC 伺服驱动器。纯 C 手写控制算法与安全状态机（不使用 MCSDK），目标覆盖电流/速度/位置三环、硬件+软件两级故障保护与经典 CAN 指令接口。",
    architectureImage: {
      src: "assets/images/foc/foc_system_architecture.svg",
      title: "单关节 FOC 伺服驱动系统架构",
      caption: "软件分层解耦（Core / bsp / servo / foc / comm）与硬件功率/采样链路总览",
      alt: "单关节 FOC 架构图，展示 STM32 固件五层、三相功率级、采样、保护及通信链路",
    },
    hardwareSpecs: [
      { label: "驱动板", value: "STM32G431CBU6 (170 MHz)、FD6288T 栅极驱动、BSC0702LS (60 V MOSFET)、3 路 5 mΩ 下桥采样电阻 + 片内 OPAMP（增益 7.33）、SIT1050T CAN 收发器，母线 18–38 V。" },
      { label: "电机", value: "42EM64 PMSM（24 V / 4 A / 0.15 N·m / 4000 rpm / 4 对极，Rs = 0.23 Ω，Ls = 0.08 mH），带 SPI (KTH7823) 与 ABZ (1024 线) 双接口编码器。" },
    ],
    layers: [
      { path: "firmware/Core/", description: "底层初始化与中断入口" },
      { path: "firmware/bsp/", description: "板级参数与 PWM / ADC / COMP / DAC 驱动" },
      { path: "firmware/servo/", description: "应用状态机、开环运行与故障保护" },
      { path: "firmware/foc/", description: "纯 C 控制算法，可在主机运行 GCC 单测" },
      { path: "firmware/comm/", description: "通信协议层，Classic CAN（500 kbps，PDO ≤ 8 B）/ CiA 402 与 UART 录波编解码（M5 计划）" },
    ],
    // 里程碑与项目 README 同步。状态使用 done、active 或 planned。
    roadmap: [
      { code: "M0", status: "done", label: "仓库骨架、CubeMX/Keil 工程、时钟与心跳灯验证" },
      { code: "M1", status: "done", label: "20 kHz 中心对齐 PWM、500 ns 死区、双 ADC 同步采样、零偏校准、过欠压与两级过流、bsp/ 与 servo/ 重构" },
      { code: "M2", status: "done", label: "Clarke / Park / 反 Park / SVPWM、开环 VF 运行、PC 端单元测试（11/11 通过 + 24 V 真机正反转验收）" },
      { code: "M3", status: "active", label: "M3.0 极性/首拍/D_max 门禁与 256 帧同步录波；锁轴双向 Id 阶跃跟踪与抗饱和、模型对标（按需补开环 Rs/Ls 辨识与 CORDIC）" },
      { code: "M4", status: "planned", label: "单反馈有感速度环（KTH7823 上电绝对角对齐 + TIM4 ABZ 模计数展开），随后补双接口诊断" },
      { code: "M5", status: "planned", label: "单位置模式、CiA 402 状态机与安全再使能、经典 CAN（500 kbps，PDO ≤ 8 B）与命令超时（发布 v1.0；随后补 MIT 阻抗）" },
      { code: "M6", status: "planned", label: "按需二选一扩展（可复现最小 CANopen 子集 或 双板 500 kbps 经典 CAN 失联/拥塞测试）" },
    ],
    docLinks: [
      { label: "仓库主页", url: "https://github.com/liucoder317/foc-joint-servo" },
      { label: "架构设计", url: "https://github.com/liucoder317/foc-joint-servo/blob/main/docs/architecture.md" },
      { label: "安全规范", url: "https://github.com/liucoder317/foc-joint-servo/blob/main/docs/safety.md" },
      { label: "完整实测日志", url: "https://github.com/liucoder317/foc-joint-servo/blob/main/docs/test-log.md" },
    ],
  },
  evidence: {
    benchTable: [
      ["PWM 与死区", "20 kHz 中心对齐，500 ns 死区（DTG=85）", "20 kHz / 50 µs，MCU 侧 3.3 V 实测死区 500 ns"],
      ["同步采样与中断耗时", "TIM1_TRGO2 下桥导通窗口触发，半周期重载可用预算 < 23.2 µs", "已验证低占空比工况落于下桥导通窗口；DBG_ADC (PB9) 应用回调内耗时：M1.2 纯采样 542 ns → M2.4 VF 静止态 12.75 µs（不含 ADC 转换与压栈出栈）"],
      ["零偏校准", "上电 1024 帧校准，空载 |i_abc| < 0.1 A", "校准后静态 i_abc 在 ±0.04 A 内"],
      ["母线保护", "UVP < 18 V、OVP > 32 V，锁存清 MOE = 0", "24 V 读数 23.96～23.99 V；过欠压均立即断波锁存，断波后采样不断"],
      ["过流保护", "W 相硬件 Break（+6 A，BKF=15）+ 三相软过流（M1 ±5 A / M2 ±3 A）", "硬件/软件注入均立即清 MOE = 0 锁存；叠加故障时首故障码保持不变"],
      ["FOC 算法单测", "纯 C Clarke/Park/SVPWM/开环模块零警告通过", "gcc -Wall -Wextra -Wdouble-promotion -Werror，11/11 全部通过"],
      ["VF 开环真机", "24 V 带 42EM64 PMSM 安全起转、正反转与调速", "0.6 V / ±25.13 rad/s 正反转均丝滑，KCL 误差 +0.045 A，保护零误触发"],
    ],
    gallery: [
      {
        src: "assets/images/foc/m1_pwm_6ch_adc_sync.png",
        title: "CH01 // PWM & ADC 同步相位",
        caption: "6 路中心对齐互补 PWM 与 DBG_ADC (PB9) 下桥中点同步采样",
        alt: "逻辑分析仪显示六路互补 PWM 与 PB9 采样脉冲对齐在下桥中点",
      },
      {
        src: "assets/images/foc/m1_deadtime_500ns.png",
        title: "CH02 // 500 ns 硬件死区",
        caption: "20 kHz 互补 PWM MCU 侧 3.3 V 实测死区 500 ns（DTG=85）",
        alt: "互补 PWM 开关沿之间的逻辑分析仪游标间隔为 500 ns",
      },
      {
        src: "assets/images/foc/m2_4_adc_isr_12_75us.png",
        title: "CH03 // 20 kHz ISR 耗时",
        caption: "M2.4 VF 开环 ADC 中断耗时 12.75 µs（周期 50 µs，占比 25.5%）",
        alt: "逻辑分析仪游标标出 VF 开环时 PB9 调试脉冲高电平持续 12.75 µs",
      },
      {
        src: "assets/images/foc/m2_4_vf_openloop_watch.png",
        title: "CH04 // VF 开环真机核验",
        caption: "24 V 带 42EM64 PMSM 运行（0.6 V / 25.13 rad/s），KCL 误差 +0.045 A",
        alt: "Keil Watch 中的 VF 开环运行状态和三相电流读数",
      },
    ],
    knownBoundaries: [
      "M3.0 电流采样极性实测收口。已核实原理图为低桥正增益差分采样（与“桥臂流向电机为正”的 FOC 约定方向相反），与 M2.4 反号现象一致，带电闭环前须统一符号并做低压固定矢量实测。",
      "评估 ES0431 §2.5.11 双 ADC 并行勘误。当前 ADC1 / ADC2 转换窗口重叠，空载静态误差在 ±0.04 A 内，M3.0 将在封波态补测单/双 ADC 噪声基线。",
      "待复测 FD6288T 后端栅极死区及 M3 完整“ADC 触发 → 最后一次 CCR 写入”耗时（可用预算 < 23.2 µs），按实测余量决定是否引入 G4 硬件 CORDIC。",
    ],
  },
  stack: [
    { label: "01 // 语言与平台", items: ["C（C11 零警告实践）", "STM32G4 / F4 / F1"] },
    { label: "02 // 核心外设", items: ["TIM1 中心对齐互补 PWM & 死区", "ADC 注入组 TRGO2 同步采样", "片内 OPAMP", "COMP + DAC 硬件 Break 过流保护", "正交编码器 / SPI 编码器", "Classic CAN", "UART / GPIO"] },
    { label: "03 // 开发与实测工具", items: ["Keil MDK 5.38 (AC6)", "STM32CubeMX", "VS Code", "GCC 主机单测", "Git", "24 MHz 逻辑分析仪", "PCAN-USB", "24 V 可调限流电源", "万用表"] },
    { label: "04 // 当前深入方向", items: ["FOC 电流 / 速度 / 位置三环", "FreeRTOS", "CANopen / CiA 402"] },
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
    note: "目前正在寻找嵌入式软件 / 电机控制相关工作机会，欢迎通过 GitHub 主页或项目仓库交流。",
  },
};
