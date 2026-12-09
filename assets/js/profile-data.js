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
      "在 STM32G4 / F4 / F1 上进行裸机与 HAL 固件开发。将硬件初始化、板级驱动、应用状态机、控制算法与通信协议拆分为 Core / bsp / servo / foc / can_proto 分层结构，控制与协议层零 HAL 依赖。",
      "磁场定向控制（FOC）采用纯 C11 手写，不依赖 MCSDK。先通过 GCC 零警告主机单测（53/53）与静态检查，再在 24 V PMSM 台架上完成 20 kHz CCMRAM 硬实时优化、参数辨识与死区前馈补偿、以及片内正交锁相扫频（FRA）伯德图真机对标。",
    ],
    kpis: [
      { value: "604.2 Hz / 83.9°", label: "片内 FRA 实测电流环 -3 dB 带宽与相位裕度", note: "14 频点 50–2000 Hz · --strict PASS" },
      { value: "0.550 ms / 3.47%", label: "死区补偿后 +1.0 A 阶跃上升时间与超调", note: "R_eff 0.317 Ω · L_eff 350 µH · RMSE 0.021 A" },
      { value: "7.89–9.92 µs", label: "20 kHz CCMRAM 快环实测峰值耗时", note: "主栈高水位 808 B / 39.45% · BASEPRI 分级" },
      { value: "53 / 53 PASS", label: "纯 C FOC / 状态机 / CAN 协议主机单测", note: "gcc -std=c11 -Wall -Wextra -Werror" },
    ],
  },
  flagship: {
    name: "foc-joint-servo",
    subtitle: "单关节 FOC 伺服驱动器 · Pure-C / Zero-MCSDK",
    repoUrl: "https://github.com/liucoder317/foc-joint-servo",
    license: "MIT",
    status: "M0–M3 VERIFIED · M4 WIP",
    summary: "基于 STM32G431CBU6 + 24 V PMSM 的单关节 FOC 伺服驱动器。纯 C 手写控制算法、故障安全状态机与 Classic CAN/CiA 402 协议库（不使用 MCSDK），已完成 M0～M3 锁轴电流环硬实时优化、参数辨识死区补偿与片内 FRA 伯德图全闭环验收，当前推进 M4 有感速度环。",
    architectureImage: {
      src: "assets/images/foc/foc_system_architecture.svg",
      title: "单关节 FOC 伺服驱动系统架构",
      caption: "软件分层解耦（Core / bsp / servo / foc / can_proto）与硬件功率/采样链路总览",
      alt: "单关节 FOC 架构图，展示 STM32 固件五层、三相功率级、采样、保护及通信链路",
    },
    hardwareSpecs: [
      { label: "驱动板", value: "STM32G431CBU6 (170 MHz)、FD6288T 栅极驱动、BSC0702LS (60 V MOSFET)、3 路 5 mΩ 下桥采样电阻 + 片内 OPAMP（增益 7.33）、SIT1050T CAN 收发器、63 V 100 µF 母线电容，母线 18–38 V。" },
      { label: "电机", value: "42EM64 PMSM（24 V / 4 A / 0.15 N·m / 4000 rpm / 4 对极；台架辨识 R_eff = 0.3171 Ω、L_eff ≈ 343–353 µH、V_leg ≈ 0.22 V），带 SPI (KTH7823) 与 ABZ (1024 线) 双接口编码器。" },
    ],
    layers: [
      { path: "firmware/Core/", description: "底层初始化与中断入口，main.c 仅作薄胶水调用" },
      { path: "firmware/bsp/", description: "板级参数、PWM / ADC / COMP / DAC / BASEPRI 临界区与 UNINIT 主栈染色" },
      { path: "firmware/servo/", description: "应用状态机、故障锁存保护、256 帧同步录波与 FRA 安全导出编排（零 HAL）" },
      { path: "firmware/foc/", description: "纯 C 控制算法（Clarke/Park/SVPWM/死区前馈/PI/FRA/编码器/速度 PI），支持 GCC 主机单测" },
      { path: "common/can_proto/", description: "纯 C11 Classic CAN（500 kbps，PDO ≤ 8 B）与 CiA 402 状态机共享协议库（零 HAL）" },
    ],
    // 里程碑与项目 README 同步。状态使用 done、active 或 planned。
    roadmap: [
      { code: "M0", status: "done", label: "仓库骨架、CubeMX/Keil 工程、时钟与心跳灯验证" },
      { code: "M1", status: "done", label: "20 kHz 中心对齐 PWM、500 ns 死区、双 ADC 同步采样、零偏校准、过欠压与两级过流、bsp/ 与 servo/ 重构" },
      { code: "M2", status: "done", label: "Clarke / Park / 反 Park / SVPWM、开环 VF 运行、PC 端单元测试与 24 V 真机正反转验收" },
      { code: "M3", status: "done", label: "锁轴电流环与阶段 1 深化验收：CCMRAM 快环 7.89–9.92 µs、BASEPRI/栈水位 39.45%、8 点 I-V 辨识与死区补偿（0.550 ms / 3.47%）、片内 FRA 伯德图（604.2 Hz / PM 83.9°）、53/53 单测" },
      { code: "M4", status: "active", label: "单反馈有感速度环（KTH7823 上电绝对角对齐 + TIM4 ABZ 模计数展开 + 制动母线保护），随后补双接口诊断" },
      { code: "M5", status: "planned", label: "单位置模式、CiA 402 状态机与安全再使能、经典 CAN（500 kbps，PDO ≤ 8 B）与命令超时（发布 v1.0；随后补 MIT 阻抗）" },
      { code: "M6", status: "planned", label: "按需二选一扩展（可复现最小 CANopen 子集 或 双板 500 kbps 经典 CAN 失联/拥塞测试）" },
    ],
    docLinks: [
      { label: "仓库主页", url: "https://github.com/liucoder317/foc-joint-servo" },
      { label: "架构设计", url: "https://github.com/liucoder317/foc-joint-servo/blob/main/docs/architecture.md" },
      { label: "安全规范", url: "https://github.com/liucoder317/foc-joint-servo/blob/main/docs/safety.md" },
      { label: "CAN 协议规范", url: "https://github.com/liucoder317/foc-joint-servo/blob/main/docs/can_bus_protocol_v1.md" },
      { label: "完整实测日志", url: "https://github.com/liucoder317/foc-joint-servo/blob/main/docs/test-log.md" },
    ],
  },
  evidence: {
    benchTable: [
      ["PWM 与死区", "20 kHz 中心对齐，500 ns 死区（DTG=85）", "20 kHz / 50 µs，MCU 侧 3.3 V 实测死区 500 ns；台架等效死区 455.5 ns（V_leg ≈ 0.22 V）"],
      ["硬实时快环与主栈", "TRGO2→CCR ≤ 10.0 µs，主栈峰值 < 60%，Break(0) 永不被常规临界区屏蔽", "CCMRAM 峰值：稳态 7.89 µs / 阶跃 7.95 µs / 死区补偿 9.02 µs / FRA 9.92 µs；主栈峰值 808 B / 2048 B（39.45%）"],
      ["母线与两级过流保护", "UVP < 18 V、OVP > 32 V、W 相 Break +6 A + 软过流 ±3 A，锁存清 MOE=0", "24 V 读数 23.96～23.99 V；硬件/软件注入立即断波锁存且断波保活采样"],
      ["电压圆抗饱和（M3.1）", "0.35 V 调试上限打 +1.4 A 逼出深度饱和，验证条件积分冻结", "连续 223 拍深度饱和下 vd_eff 严格钳在 0.3500 V、vd_req 稳在 0.3750 V（0 超调）"],
      ["I-V / 电感辨识与死区补偿", "分离 R_eff / V_dead / L_eff，+1.0 A 阶跃上升 ≤ 0.80 ms、超调 ≤ 5%", "8 点双极性 I-V 拟合 R² = 0.99972（R_eff=0.3171 Ω, L_eff≈350 µH）；补偿后上升 0.550 ms、超调 3.47%、RMSE 0.0214 A"],
      ["片内 FRA 电流环伯德图", "14 频点 50–2000 Hz 单极性小信号扫频，-3 dB ≥ 500 Hz、PM ≥ 45°", "plot_bode.py --strict PASS：闭环 -3 dB 带宽 604.2 Hz（模型 640.9 Hz，-5.7%）、开环穿越 533.5 Hz、最坏相位裕度 83.9°"],
      ["纯 C 主机单测与静态门禁", "零警告编译 + 分层/故障硬关断/Cppcheck 门禁全绿", "53/53 PASSED（foc 24 + servo 21 + can_proto 8）+ check_repo.py PASSED"],
    ],
    gallery: [
      {
        src: "assets/images/foc/m3_current_bode.svg",
        title: "CH01 // 片内 FRA 电流环伯德图",
        caption: "24 V 锁轴 50–2000 Hz 实测与离散模型对标：闭环 -3 dB = 604.2 Hz，开环 PM = 83.9°",
        alt: "电流环闭环幅频与相频伯德图，蓝色实测曲线与灰色离散模型高度吻合",
      },
      {
        src: "assets/images/foc/m3_step_dt_comp.svg",
        title: "CH02 // 死区前馈补偿 +1.0 A 阶跃",
        caption: "实板 RL 校准 + 指令电流死区前馈补偿后：上升 0.550 ms、超调 3.47%、RMSE 0.0214 A",
        alt: "24 V 锁轴 +1.0 A 电流阶跃响应与离散理论模型叠图",
      },
      {
        src: "assets/images/foc/iv_deadtime_fit.svg",
        title: "CH03 // 8 点双极性 I-V 拟合",
        caption: "分离台架相电阻 R_eff = 0.3171 Ω 与 500 ns 死区压降 V_dead_d = 0.2915 V（R² = 0.99972）",
        alt: "8 点双极性稳态电流电压线性拟合图，清晰展示过零死区截距",
      },
      {
        src: "assets/images/foc/m3_step_sat035v.svg",
        title: "CH04 // 电压圆限幅与条件抗饱和",
        caption: "0.35 V 限幅打 +1.4 A 连续 223 拍深度饱和，vd_eff 稳钳 0.3500 V、积分零 windup",
        alt: "电压圆限幅与抗饱和测试波形，vd_eff 平台严格贴合 0.35 V",
      },
      {
        src: "assets/images/foc/m1_pwm_6ch_adc_sync.png",
        title: "CH05 // PWM & ADC 同步相位",
        caption: "6 路中心对齐互补 PWM 与 DBG_ADC (PB9) 下桥中点同步采样",
        alt: "逻辑分析仪显示六路互补 PWM 与 PB9 采样脉冲对齐在下桥中点",
      },
      {
        src: "assets/images/foc/m2_4_vf_openloop_watch.png",
        title: "CH06 // VF 开环真机核验",
        caption: "24 V 带 42EM64 PMSM 运行（0.6 V / 25.13 rad/s），KCL 误差 +0.045 A",
        alt: "Keil Watch 中的 VF 开环运行状态和三相电流读数",
      },
    ],
    knownBoundaries: [
      "M3.0 电流极性与 M3 阶段 1 死区非线性已通过实测闭环收口（BOARD_I_SIGN = -1.0f；指令电流纯前馈死区补偿根治过零负阻自激）。",
      "ES0431 §2.5.11 双 ADC 并行转换窗口重叠带来约 ±0.05 A 空载噪声，功率级 FD6288T 后端栅极死区待示波器复测。",
      "M4 有感速度环进入实板实施前，按 Gate 1 方案先完成 KTH7823 全信号隔离空载电平核查与裸轴优先再生制动母线泵升摸底（OPTR 0xFBEFF8AA 已实核通过）。",
    ],
  },
  stack: [
    { label: "01 // 语言与平台", items: ["C（C11 零警告实践）", "STM32G4 / F4 / F1", "Python（辨识/录波/Bode 自动化）"] },
    { label: "02 // 核心外设", items: ["TIM1 中心对齐互补 PWM & 死区", "ADC 注入组 TRGO2 同步采样", "片内 OPAMP & CCMRAM", "COMP + DAC 硬件 Break 过流保护", "正交编码器 / SPI 编码器", "Classic CAN", "UART / GPIO"] },
    { label: "03 // 开发与实测工具", items: ["Keil MDK 5.38 (AC6)", "STM32CubeMX", "VS Code", "GCC 主机单测 & Cppcheck", "Git", "24 MHz 逻辑分析仪", "PCAN-USB", "24 V 可调限流电源", "万用表"] },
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
