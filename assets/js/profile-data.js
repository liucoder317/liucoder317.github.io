"use strict";

// 工程档案数据文件，口径以 foc-joint-servo/docs/test-log.md 与 can-motion-hub/docs/test-log.md（截至 2026-12-30）为准。
window.PROFILE_DATA = {
  meta: {
    handle: "liucoder317",
    title: "嵌入式软件工程师 · 电机控制与具身机器人关节伺服",
    metaLine: "liucoder317 · 深圳 · 3 年机器人关节及工业伺服/步进驱动器研发（STM32 / 功率级保护 / CANopen & EtherCAT 联调 / EOL 产测）",
    summary: "聚焦[[具身机器人关节伺服]]与[[异构多轴实时运控]]：独立完成 STM32G431 纯 C [[有感三环 FOC]] 伺服与 STM32G0B1 [[FreeRTOS 三板 CAN 安全联锁中枢]]的架构设计、方案权衡与台架量化验证，所有数据与波形均可回溯源码和原始日志。",
    githubUrl: "https://github.com/liucoder317",
    focLogUrl: "https://github.com/liucoder317/foc-joint-servo/blob/main/docs/test-log.md",
    canLogUrl: "https://github.com/liucoder317/can-motion-hub/blob/main/docs/test-log.md",
  },
  nav: [
    { id: "overview", label: "核心实测" },
    { id: "projects", label: "公开工程" },
    { id: "cases", label: "排障案例" },
    { id: "evidence", label: "数据与边界" },
    { id: "background", label: "背景与能力" },
  ],
  metrics: [
    {
      label: "FOC 电流环闭环带宽",
      value: "604.2 Hz",
      note: "24 V 锁轴 14 点扫频 · PM 83.9° · 死区前馈超调 3.47%",
    },
    {
      label: "齿槽前馈抑振 · Kt 标定",
      value: "-74.67%",
      note: "速度周期 RMS 降 71.55% / 74.67% · BEMF Kt 0.028368 N·m/A",
    },
    {
      label: "399 万拍全 ISR 峰值",
      value: "28.08 µs",
      note: "三板联调 0 超时（< 50 µs）· 快环写 CCR 14.51 µs · 325 单测",
    },
    {
      label: "100 轮高负载双轴急停",
      value: "≤ 400.2 µs",
      note: "75～80% 负载 G431 400.2 / F405 380.2 µs（≤ 1 ms，0 错帧）",
    },
  ],
  stageGroups: [
    {
      id: "foc",
      label: "项目一 · foc-joint-servo",
      sub: "FOC 闭环带宽、死区前馈辨识与位置控制",
      charts: [
        {
          tab: "电流环扫频伯德图",
          src: "assets/images/foc/m3_current_bode.svg",
          title: "电流环片内扫频伯德图（14 点实测）",
          caption: "24 V 锁轴 50～2000 Hz 14 点片内正交扫频。实测闭环 -3 dB 带宽 604.2 Hz，分段 ZOH 修正 Z 模型预测 636.0 Hz（偏差 -5.0%，幅值 RMSE 0.17 dB，相位 RMSE 2.04°），反推开环相位裕度 83.9°。",
          alt: "电流环闭环幅频与相频伯德图，实测曲线与分段 ZOH 离散模型基本重合",
        },
        {
          tab: "+1 A 电流阶跃",
          src: "assets/images/foc/m3_step_dt_comp.svg",
          title: "死区前馈与实板参数校准后的 +1 A 电流阶跃",
          caption: "改用指令电流判向做死区前馈，按实测参数（R_eff = 0.317 Ω，L_eff ≈ 350 µH）重算 PI 后，上升时间 0.550 ms，超调从 12.58% 降到 3.47%，与模型 RMSE 0.0184 A。",
          alt: "24 V 锁轴 1 A 电流阶跃实测与分段 ZOH 离散模型叠图",
        },
        {
          tab: "500 rpm 速度阶跃",
          src: "assets/images/foc/m4_3_speed_step_500rpm.svg",
          title: "24 V 裸轴 0 到 500 rpm 速度阶跃",
          caption: "24 V 裸轴工况，速度超调 7.33%，稳定时间 146 ms，母线电压峰值 24.24 V，快环控制链峰值 13.48 µs，256 帧零故障。",
          alt: "0 到 500 rpm 速度阶跃实测曲线，附 q 轴电流和母线电压波形",
        },
        {
          tab: "CAN 20 轮往返定位",
          src: "assets/images/foc/m5_pos_repeat_20cycles.svg",
          title: "经典 CAN 500 kbps · 20 轮往返定位误差",
          caption: "24 V 裸轴 0 与 +12.566 rad 间以 200 Hz 下发 0x401 位置指令，连跑两遍各 10 轮：最大稳态误差 0.010 / 0.008 rad（自身编码器反馈），两端极差 ≤ 0.008 rad，0 丢帧。",
          alt: "经典 CAN 500 kbps 20 轮往返定位误差折线图，40 个端点全部落在门限内",
        },
      ],
    },
    {
      id: "hub",
      label: "项目二 · can-motion-hub",
      sub: "三板 CAN 高负载急停、总线仲裁与精简六态机",
      charts: [
        {
          tab: "100 轮急停与 ISR 预算",
          src: "assets/images/can/03_estop_and_isr_benchmarks.png",
          title: "三板 75～80% 高负载 100 轮双轴急停与 399 万拍全 ISR 预算",
          caption: "12 MS/s 逻辑分析仪直采 G0B1 PA15 入槽到从站切力矩：G431 MOE=0 最大 400.2 µs（P50 249.8 / P95 370.1），F405 ENN↑ 最大 380.2 µs（P50 239.2 / P95 360.4），100/100 轮 0 超标；同步采 G431 PB9 3,994,415 拍全 ISR 峰值 28.08 µs（< 50 µs），三板栈水位与总线错误均正常。",
          alt: "三板 75 至 80% 负载 100 轮双轴急停延迟分布、G431 399 万拍全 ISR 时间预算与三板运行栈水位图",
        },
        {
          tab: "三板拓扑与仲裁优先级",
          src: "assets/images/can/01_can_3board_topology.png",
          title: "三板异构多轴 CAN 拓扑与 11-bit 仲裁优先级",
          caption: "四节点手拉手物理拓扑（断电整线 60.5 Ω、F405 端子交叉线序与联调共参考地 1.3 Ω 实测口径）及 0x000～0x700 硬件仲裁优先级分配。",
          alt: "三板异构多轴 CAN 500 kbps 物理层拓扑与 11-bit CAN ID 仲裁优先级图",
        },
        {
          tab: "精简六态机与锁存门禁",
          src: "assets/images/can/04_cia402_safety_state_machine.png",
          title: "三板共用精简六态机（参照 CiA 402 习惯）与分级锁存门禁",
          caption: "common/can_proto/ 共享六态机跃迁规则、单向 FAULT_LATCHED 退出门禁，以及硬故障禁远程清除与可恢复故障白名单边界。",
          alt: "三板共用精简六态机跃迁图与分级故障锁存门禁清单",
        },
      ],
    },
  ],
  projects: {
    foc: {
      name: "foc-joint-servo",
      repoUrl: "https://github.com/liucoder317/foc-joint-servo",
      status: "v1.0 24 V 裸轴全项实测 · 齿槽前馈与 Kt 双法标定已测 · v2.0 阻抗力控待测",
      subtitle: "具身机器人单关节 PMSM 伺服驱动器 · STM32G431CBU6 · 手写纯 C · Classic CAN 500 kbps",
      lead: "面向具身机器人关节伺服原型，**脱离 ST MCSDK 从零手写**可移植 [[有感三环 FOC]] 固件（20 kHz 裸机电流环 / 1 kHz 速位环），打通零 HAL 分层、参数辨识建模、齿槽抑振、功率保护与 PC 端自动化单测。",
      modules: [
        {
          title: "1. 零 HAL 五层分层与 20 kHz 裸机快环实时优化",
          rows: [
            { kind: "arch", tag: "架构规划", text: "20 kHz 电流环刻意留在**裸机快环中断**规避调度抖动，将 [[FOC 算法（Clarke/Park/SVPWM）]]、状态机与 CAN 协议抽离为**零 HAL 纯 C 核心**，硬件访问收口于 BSP。" },
            { kind: "risk", tag: "风险收敛", text: "通过 .map 与反汇编剔除 64 位软除法和 Flash 跨区跳转，核心快环与故障中断迁入零等待 [[CCMRAM 实时优化]]。" },
            { kind: "res", tag: "量化验收", text: "24 V 裸轴 CAN 200 Hz 下写 PWM 峰值 **14.51 µs**（余量 8.69 µs）；399 万拍含慢环全 ISR 峰值 **28.08 / 50 µs（0 超时）**。" },
          ],
        },
        {
          title: "2. 电机参数辨识、死区前馈与齿槽谐波抑振",
          rows: [
            { kind: "arch", tag: "架构规划", text: "建立 [[R/L/死区参数辨识]] → [[分段 ZOH 频域建模]] → [[片内 FRA 扫频]] 量化整定流程，替代手册标称值盲调。" },
            { kind: "risk", tag: "风险收敛", text: "改用 [[指令电流死区前馈]] 消除过零负阻自激并配合 [[电压圆抗积分饱和]]；整圈辨识库仑摩擦与 256 点 [[齿槽谐波前馈]] 回填 Flash。" },
            { kind: "res", tag: "量化验收", text: "+1 A 阶跃**超调 12.58% → 3.47%**（上升 0.55 ms），电流环带宽 **604.2 Hz（PM 83.9°）**；速度周期 RMS 降 **71.55% / 74.67%**，BEMF Kt **0.028368 N·m/A（R² = 0.9999992）**。" },
          ],
        },
        {
          title: "3. 互补 PWM 波峰同步采样与功率级分级保护",
          rows: [
            { kind: "arch", tag: "架构规划", text: "配置 [[20 kHz 中心对齐互补 PWM]] 与 [[波峰双 ADC 注入同步采样]]，独立于输出使能门控，消除封波后观测盲区。" },
            { kind: "risk", tag: "风险收敛", text: "修复 170 MHz 高主频同步写延迟误报与启动竞态，调优 [[硬件比较器数字滤波]] 抑制 24 V 开波毛刺，建立软硬三级过流/过欠压锁存。" },
            { kind: "res", tag: "量化验收", text: "台架实板验证 **MCU 侧 500 ns 死区**、**W 相硬件瞬时封波**、**三相软件过流**与 **18～32 V 母线过欠压锁存**。" },
          ],
        },
        {
          title: "4. 单芯片磁编三环、CAN 安全锁存与 PC 端单测",
          rows: [
            { kind: "arch", tag: "架构规划", text: "单颗 [[KTH7823（SPI 启角 + ABZ 实时）]] 驱动速度/位置外环；总线侧启用 [[Classic CAN TX Queue]] 为故障帧留槽并设独立急停槽。" },
            { kind: "risk", tag: "风险收敛", text: "消除高刚度位置 40 Hz 振荡并加母线再生限流；按接收顺序戳丢弃急停前积压旧指令，搭建 [[GCC Mock 单测与 Cppcheck]] 前置门禁。" },
            { kind: "res", tag: "量化验收", text: "CAN 200 Hz 20 轮往返**自持编码器误差 ≤ 0.010 rad（0 丢帧）**，拔线锁存不自启；主机单测 **325/325 PASS、0 静态告警**。" },
          ],
        },
      ],
      highlights: [
        {
          tag: "架构规划",
          text: "20 kHz 裸机电流环 + 1 kHz 速度/位置串级闭环，算法与协议层与外设解耦，主机端 325/325 GCC 单测与 Cppcheck 零告警。",
        },
        {
          tag: "风险收敛",
          text: "指令电流死区前馈消除过零负阻自激，256 点齿槽/摩擦前馈回填 Flash；快环与故障中断迁入零等待 CCMRAM，消除软除法抖动。",
        },
        {
          tag: "量化验证",
          text: "电流环 604.2 Hz / PM 83.9°，+1 A 超调 3.47%，齿槽速度周期 RMS 降 71.55% / 74.67%；CAN 20 轮误差 ≤ 0.010 rad（0 丢帧）。",
        },
      ],
      specs: [
        { label: "驱动板与功率级", value: "STM32G431CBU6（170 MHz，10 KB CCMRAM），FD6288T + BSC0702LS，三路 5 mΩ 下桥采样与片内运放，SIT1050T 经典 CAN（板载 120 Ω R15）。" },
        { label: "电机与编码器", value: "42EM64 PMSM（24 V / 4 A / 0.15 N·m / 4 对极，实测 R_eff = 0.317 Ω，V_dead = 0.29 V，L_eff ≈ 350 µH，BEMF Kt = 0.028368 N·m/A）；KTH7823（SPI 绝对角 + 4096 CPR ABZ）。" },
        { label: "编译与离线门禁", value: "Keil AC6 V6.19 0 Error / 0 Warning；GCC 单元测试 325/325 通过；Cppcheck 零告警；模型复算与标定自检脚本全通过。" },
      ],
      architectureImage: {
        src: "assets/images/foc/foc_system_architecture.svg",
        title: "foc-joint-servo 系统架构图",
        caption: "固件五层解耦、三相功率级采样保护与经典 CAN 通信链路（架构图，实测与未测范围见文末边界）。",
        alt: "单关节 FOC 伺服驱动器系统架构图，展示 STM32 固件分层、功率级与通信链路",
      },
      layers: [
        ["firmware/Core/", "CubeMX 初始化、时钟与异常中断入口", "异常向量直连封波，随芯片绑定"],
        ["firmware/bsp/", "PWM/ADC/COMP、SPI/ABZ 编码器、FDCAN 队列与主栈统计", "封装底层外设，不向外泄露句柄"],
        ["firmware/servo/", "控制调度、分级故障锁存、两层超时与 256 帧录波", "仅调用 bsp/ 接口，电脑端用桩单测"],
        ["firmware/foc/", "坐标变换、SVPWM、死区前馈、PI、规划与片内扫频", "纯 C 算法，脱离芯片直接单测"],
        ["common/can_proto/", "经典 CAN 编解码与精简六态机", "G431 / G0B1 / F405 与电脑端逐字节共用"],
      ],
      milestones: [
        { code: "M0", status: "done", label: "工程骨架与时钟" },
        { code: "M1", status: "done", label: "PWM 与保护" },
        { code: "M2", status: "done", label: "纯 C FOC 与 VF" },
        { code: "M3", status: "done", label: "辨识与片内扫频" },
        { code: "M4", status: "done", label: "速度环与 CCMRAM" },
        { code: "M5", status: "done", label: "位置环与 CAN" },
        { code: "标定", status: "done", label: "齿槽前馈与 Kt 双法标定" },
        { code: "v2.0", status: "active", label: "MIT 阻抗与独立表计核校" },
      ],
      docLinks: [
        { label: "仓库主页", url: "https://github.com/liucoder317/foc-joint-servo" },
        { label: "完整实测日志", url: "https://github.com/liucoder317/foc-joint-servo/blob/main/docs/test-log.md" },
        { label: "实时架构设计", url: "https://github.com/liucoder317/foc-joint-servo/blob/main/docs/architecture.md" },
        { label: "保护与安全设计", url: "https://github.com/liucoder317/foc-joint-servo/blob/main/docs/safety.md" },
        { label: "经典 CAN 协议", url: "https://github.com/liucoder317/foc-joint-servo/blob/main/docs/can_bus_protocol_v1.md" },
        { label: "速度阶跃 CSV", url: "https://github.com/liucoder317/foc-joint-servo/blob/main/docs/assets/m4_speed_step_500rpm.csv" },
      ],
      demoLinks: [
        { label: "FOC + SVPWM + 波峰采样时序交互实验台", url: "demos/foc-svpwm-timing-lab.html" },
        { label: "3D 关节与手轮装机模型", url: "demos/foc-joint-review.html" },
      ],
    },
    hub: {
      name: "can-motion-hub",
      repoUrl: "https://github.com/liucoder317/can-motion-hub",
      status: "三板联调与 100 轮双轴高负载急停实测通过",
      subtitle: "异构多轴 CAN 运动控制与安全联锁中枢 · STM32G0B1 + G431 + F405 · FreeRTOS · Classic CAN 500 kbps",
      lead: "面向具身机器人“旋转关节 + 直线滑台”多轴协同，**复用项目一零 HAL 共享协议落地一主两从三板组网**（[[Classic CAN 500 kbps]]），实现 [[FreeRTOS 确定性调度]]、并发安全与高负载跨板急停。",
      modules: [
        {
          title: "1. FreeRTOS 确定性三任务与 FDCAN 急停抢占",
          rows: [
            { kind: "arch", tag: "架构规划", text: "G0B1 主站采用 [[FreeRTOS 确定性三任务架构]]（安全仲裁、5 ms 双轴调度、串口遥测），双仓逐字节复用零 HAL 共享协议与精简六态机。" },
            { kind: "risk", tag: "风险收敛", text: "启用 [[FDCAN TX Queue 急停留槽]]，确保高总线负载下 0x000 急停广播不被低优先级控制帧阻塞。" },
            { kind: "res", tag: "量化验收", text: "高负载联调三任务栈稳在 **25% / 36% / 41%（0 抖动 0 溢出）**；留存 **39 万帧 0 错 0 丢**长稳实测。" },
          ],
        },
        {
          title: "2. 中断临界区并发安全与防 ABA 锁存状态机",
          rows: [
            { kind: "arch", tag: "架构规划", text: "适配 Cortex-M0+ 无 BASEPRI 约束，实现 [[极短关中断临界区并发安全]]，将单调故障代次与发送校验绑定为原子操作。" },
            { kind: "risk", tag: "风险收敛", text: "落地 [[防 ABA 故障锁存状态机]] 与两步防误解锁门禁，杜绝清故障瞬间并发旧使能帧触发误启动。" },
            { kind: "res", tag: "量化验收", text: "**主站运行态掉电冷重启 6 ms 内自动同步从站锁存态**，静置 2 s 双轴绝不自启，全程拒复/误启 **0 次**。" },
          ],
        },
        {
          title: "3. 闭环步进从站零 HAL 重构与自动化质量门禁",
          rows: [
            { kind: "arch", tag: "架构规划", text: "完成 [[STM32F405 闭环步进从站零 HAL 重构]]，落地安全总闸、光电复触回零、双层看门狗与分级堵转保护。" },
            { kind: "risk", tag: "风险收敛", text: "剩余行程分级减速抑制过冲，核对原理图硬件限位切力矩路径；全仓落地 [[主机单测 + Cppcheck + 链接/头文件门禁]]。" },
            { kind: "res", tag: "量化验收", text: "实板**复触回零 0 误差、1000～5000 Hz 闭环误差 ±1～2 步**；**9 套主机单测、Cppcheck 0 告警、双板编译 0W**。" },
          ],
        },
        {
          title: "4. 三板异构组网联调与跨节点安全联锁压测",
          rows: [
            { kind: "arch", tag: "架构规划", text: "搭建 [[G0B1 + G431 + F405 三板手拉手组网]] 与 PCAN 75～80% 背景注流环境，以 12 MS/s 逻辑分析仪直采端到端延迟。" },
            { kind: "risk", tag: "风险收敛", text: "现场排查从站反接（实证 Bus-Off 恢复）与同 ID 冲突；系统验证 [[单节点断电双向互锁、主站停跳与单端拔终端容错]]。" },
            { kind: "res", tag: "量化验收", text: "100/100 轮双轴急停 **G431 max 400.2 µs / F405 max 380.2 µs（≤ 1 ms）**；同期 G431 **399 万拍全 ISR ≤ 28.08 µs，0 错帧**。" },
          ],
        },
      ],
      highlights: [
        {
          tag: "架构规划",
          text: "G0B1（FreeRTOS 三任务）主站统一编排旋转关节伺服与隔离闭环步进滑台，双仓逐字节共用 common/can_proto/。",
        },
        {
          tag: "风险收敛",
          text: "FDCAN1 TX Queue 给 0x000 急停留专用位，配合故障代次 fault_gen 与极短关中断临界区，杜绝清故障后旧使能 ABA 误启。",
        },
        {
          tag: "量化验证",
          text: "75～80% 负载 100/100 轮双轴急停 G431 ≤ 400.2 µs / F405 ≤ 380.2 µs，PB9 399 万拍全 ISR max 28.08 µs，0 错帧 0 跳号。",
        },
      ],
      architectureImage: {
        src: "assets/images/can/can_system_architecture.svg",
        title: "can-motion-hub 系统分层与安全联锁架构图",
        caption: "上位机压测取证、G0B1 FreeRTOS 三任务主站、共享 CAN 协议层及 G431 / F405 双异构从站架构。",
        alt: "多轴运动控制主站与跨节点安全联锁系统架构图，展示 PC 侧压测、STM32G0B1 三任务、Classic CAN 500 kbps 总线以及 G431 与 F405 双从站",
      },
      nodes: [
        ["master-g0b1/", "STM32G0B1CBT6（64 MHz / FreeRTOS / FDCAN1 + TJA1051T/3）", "多轴调度、100 ms 心跳、急停抢占（中间节点，拔除 120 Ω）"],
        ["foc-joint-servo", "STM32G431CBU6 + 42EM64 + KTH7823 + SIT1050T", "旋转关节伺服从站（左端节点，保留板载 120 Ω）"],
        ["slave-f405/", "STM32F405RGT6 + TMC2209 + MT6701 + 隔离 CAN（B0505S + CA-IS3742HN + TJA1050T）", "直线滑台闭环步进与限位联锁（右端节点，保留 120 Ω）"],
      ],
      verified: [
        "离线门禁：9 套主机 C 测试、13 项 CubeMX 回归、16 个头文件自包含编译、Cppcheck 23 单元与 54 项链接负例全过；双板 Keil ARMCC V5.06 均 0E/0W（F405 四级嵌套栈 1,568 ≤ 2,457 B）。",
        "电气与 F405 冒烟：整线 60.5 Ω，单板隔离 OL（共 24 V 分线器联调 1.3 Ω 共参考地），B0505S 5.22 V，复位 ENN 3.3 V；复触回零 err=+0 step，1000～5000 Hz 闭环 ±1～2 step，堵转 +187 WARN → +208 0x0A 封波清 HOMED。",
        "三板静默与联动：60 s IDLE 静默（310 fps 零控制帧零错帧）；610 fps 双轴同步定位（G431 0.011 rad / F405 30.01→9.99 mm），两步解锁全过。",
        "100 轮双轴高负载急停（12 MS/s 直采，入槽到切力矩严格上界）：G431 MOE=0 max 400.2 µs（P50 249.8 / P95 370.1），F405 ENN↑ max 380.2 µs（P50 239.2 / P95 360.4）；PB9 399 万拍 max 28.08 µs；TEC/REC/LEC/RF0L/drop/gap/overrun 全 0，任务栈 25%/36%/41%。",
        "跨节点故障矩阵：G431 断电与 F405 失联双向跨板锁存；主站停跳双轴独立 0x0C + 冷重启 6 ms 同步锁存不自启；拔单端 120 Ω 短线零错帧。",
      ],
      planned: [
        "限能短路夹具到位后，补测受控 Bus-Off 物理短接恢复与故障统计。",
        "可选深化：补采 1000 轮以上长尾分布，以及 F405 512 样 / G431 第 5 层机械停稳导出统计。",
      ],
      docLinks: [
        { label: "仓库主页", url: "https://github.com/liucoder317/can-motion-hub" },
        { label: "三板实测日志", url: "https://github.com/liucoder317/can-motion-hub/blob/main/docs/test-log.md" },
        { label: "共享 CAN 协议", url: "https://github.com/liucoder317/can-motion-hub/blob/main/docs/can_bus_protocol_v1.md" },
      ],
      demoLinks: [
        { label: "三板 CAN 拓扑与装机模型", url: "demos/can-3board-review.html" },
      ],
    },
  },
  cases: [
    {
      title: "死区补偿引起零电流自激，辨识真实电感后重算 PI",
      symptom: "给 0 A 指令时电流被拉偏到 **-0.17 A** 并在过零区抖动；按手册 80 µH 算出的 PI 在 +1 A 阶跃下**超调达 12.58%**。",
      action: "定位初版按实测相电流判向在过零区引入负阻正反馈；改为 [[指令电流死区前馈]]，并以 8 点双极性 I-V 拟合与阶跃积分辨识实板参数（[[R/L 与死区参数辨识]]）重算 PI。",
      verify: "24 V 锁轴零点稳态回到 **±0.01 A**，+1 A 阶跃**超调降至 3.47%、上升 0.55 ms**，与分段 ZOH 离散模型 RMSE 0.0184 A。",
      results: [
        { value: "±0.01 A", label: "零点稳态" },
        { value: "3.47%", label: "超调（原 12.58%）" },
        { value: "0.55 ms", label: "上升（原 1.55 ms）" },
      ],
      lightboxSrc: "assets/images/foc/m3_step_dt_comp.svg",
      lightboxLabel: "查看 +1 A 电流阶跃对标图",
    },
    {
      title: "反汇编定位快环耗时瓶颈，迁入 CCMRAM 压回时延",
      symptom: "接入 1 kHz 速度环后，ADC 触发到写完三路 PWM 比较寄存器的峰值涨至 **15.75 µs**，超出 14 µs 内部预算。",
      action: "通过 [[.map 与反汇编热点定位]] 查出写 PWM 前的 Flash 跨区跳转（标准库三角函数）和 64 位软件除法；改用多项式同算正余弦，并将快环核心与硬件故障中断迁入零等待 [[CCMRAM]]。",
      verify: "速度闭环峰值降至 **13.48 µs**，接位置环与 CAN 200 Hz 后 **14.51 µs**（< 23.2 µs）；三板联调 399 万拍全 ISR 峰值 **28.08 µs（< 50 µs，0 超时）**。",
      results: [
        { value: "13.48 µs", label: "速度闭环峰值" },
        { value: "14.51 µs", label: "三环 + CAN 峰值" },
        { value: "28.08 µs", label: "399 万拍全 ISR 最大" },
      ],
      lightboxSrc: "assets/images/can/03_estop_and_isr_benchmarks.png",
      lightboxLabel: "查看 399 万拍 ISR 与急停预算图",
    },
    {
      title: "消除 42EM64 齿槽卡滞与行程两端 40 Hz 振荡",
      symptom: "位置环刚度低时出现 **-12.83 rad/s 反弹**与 +0.101 rad 残差；拉高刚度后行程两端起 **40 Hz 持续振荡**。",
      action: "量化确认裸轴齿槽与静摩擦吃掉 0.22～0.25 A，高刚度使穿越逼近测速低通相移区；经四轮速位增益整定避开相移峰，后续进一步补齐 256 点 [[齿槽/库仑摩擦前馈]] 压低低速波动。",
      verify: "24 V 裸轴 CAN 200 Hz 连跑 20 轮往返，自持编码器最大稳态误差 **0.010 / 0.008 rad**（极差 ≤ 0.008 rad，**0 丢帧**）；开启齿槽前馈后低速周期 RMS 降 **71.55% / 74.67%**。",
      results: [
        { value: "-74.67%", label: "齿槽速度 RMS 降幅" },
        { value: "0.008 rad", label: "第 2 遍最大误差" },
        { value: "≤ 0.008 rad", label: "20 轮重复极差" },
      ],
      lightboxSrc: "assets/images/foc/m5_pos_repeat_20cycles.svg",
      lightboxLabel: "查看 20 轮往返定位误差图",
    },
    {
      title: "封堵 FDCAN 拔线残留旧帧与急停后 ABA 误启动",
      symptom: "CAN 拔线重连时硬件发送 FIFO 先吐出 **3 帧断线前旧状态**；代码走查亦发现并发通道可能让旧使能覆盖急停锁存。",
      action: "从站改为 [[FDCAN TX Queue]] 为故障帧留槽，设独立 0x000 急停槽与单调顺序戳；主站引入单调故障代次与极短关中断临界区构建 [[防 ABA 并发安全]] 门禁。",
      verify: "拔线重连 **2 s 不自启**；三板 75～80% 负载 100/100 轮双轴急停 **≤ 400.2 / 380.2 µs**，须两步解锁，主站冷重启 **6 ms 同步锁存**。",
      results: [
        { value: "400.2 / 380.2 µs", label: "100 轮双轴急停最大" },
        { value: "6 ms", label: "冷启动同步锁存" },
        { value: "0 次", label: "逆序误开波与拒复" },
      ],
      lightboxSrc: "assets/images/can/04_cia402_safety_state_machine.png",
      lightboxLabel: "查看精简六态机与锁存门禁图",
    },
  ],
  evidence: {
    categories: [
      { key: "core", label: "核心 7 项" },
      { key: "all", label: "全部（15）" },
      { key: "current", label: "电流与辨识" },
      { key: "motion", label: "速度与位置" },
      { key: "can", label: "总线与安全" },
      { key: "host", label: "电脑端单测" },
    ],
    rows: [
      { core: true, category: "current", name: "电流环片内扫频", result: "24 V 锁轴 50～2000 Hz 14 点扫频：闭环 -3 dB 带宽 604.2 Hz（模型 636.0 Hz，偏差 -5.0%），幅值 RMSE 0.17 dB，相位 RMSE 2.04°，反推开环相位裕度 83.9°", level: "bench" },
      { core: true, category: "current", name: "+1 A 电流阶跃与死区前馈", result: "指令电流前馈 + 实测 R/L 重算 PI：上升时间 0.550 ms，超调由 12.58% 降到 3.47%，与模型 RMSE 0.0184 A", level: "bench" },
      { core: true, category: "current", name: "齿槽与库仑摩擦前馈", result: "±2.0 rad/s 整圈辨识库仑摩擦 0.1315 A + 256 点 1～48 阶谐波表回填 Flash；A/B 实测速度周期 RMS 降 71.55%（正）/ 74.67%（反），峰峰值降 64.19% / 61.91%", level: "bench" },
      { core: false, category: "current", name: "Kt 双法标定与摆臂实时核验", result: "裸轴反电动势法 0.028368 N·m/A（36 趟，R² = 0.9999992）；固定双挂销摆臂作差法（12 趟 0-GAP）0.026656～0.027101 N·m/A（两臂均值差 0.22%，较 BEMF 差 -4.47%～-6.03%，待独立表计核校电流增益）；摆臂慢拍 max 32.08 µs，动态主栈 41.88%", level: "bench" },
      { core: false, category: "current", name: "电机电阻、死区与电感辨识", result: "8 点双极性 I-V 拟合得 R_eff = 0.317 Ω、V_dead = 0.29 V（R² = 0.9997，折算有效死区约 455 ns）；阶跃积分辨识 L_eff ≈ 350 µH", level: "bench" },
      { core: false, category: "current", name: "电压圆限幅与抗饱和", result: "0.35 V 低压限幅下给 1.4 A 指令连续 223 拍稳定钳位，退饱和无超调；MCU 侧死区逻辑分析仪核对 500 ns", level: "bench" },
      { core: false, category: "motion", name: "速度阶跃与再生限流", result: "24 V 裸轴 0 到 500 rpm 超调 7.33%（稳定 146 ms，母线 24.24 V，快环 13.48 µs）；1000 到 0 rpm 减速母线峰值 26.79 V（未触及 27 V 门槛）", level: "bench" },
      { core: true, category: "motion", name: "经典 CAN 位置闭环（20 轮）", result: "500 kbps / 200 Hz，0 与 +12.566 rad 往返两遍各 10 轮：最大稳态误差 0.010 / 0.008 rad（自身编码器反馈），两端极差 ≤ 0.008 rad，0 丢帧", level: "bench" },
      { core: true, category: "motion", name: "全 ISR 脉宽与快环实时余量", result: "三板高负载 100 轮联调期间 PB9 连续采 3,994,415 拍：常规快环 P95 = 11.25 µs，含 1 kHz 慢环全 ISR P99 = 26.17 / max 28.08 µs（< 50 µs）；TRGO2 到写 CCR 峰值 14.51 µs，G431 主栈 32.19%", level: "bench" },
      { core: false, category: "motion", name: "F405 步进闭环、回零与堵转保护", result: "三板从站独立固件实测：复触回零 err = +0 step，1000 / 3000 / 5000 Hz 往返闭环误差 ±1～2 step；堵转 +187 步告警不停机，超 200 步（+208 步）封波锁 0x0A 并清 HOMED", level: "bench" },
      { core: true, category: "can", name: "三板双轴高负载急停延迟分布（100 轮）", result: "G0B1 + G431 + F405 75～80% 负载 100/100 轮：G431 MOE=0 min 135.4 / P50 249.8 / P95 370.1 / max 400.2 µs，F405 ENN↑ min 131.9 / P50 239.2 / P95 360.4 / max 380.2 µs（≤ 1 ms），0 错帧 0 跳号 0 拒复", level: "bench" },
      { core: false, category: "can", name: "三板静默、跨节点断电联锁与主站冷重启", result: "60 s IDLE 静默（310 fps 零控制帧）；双板稳态 390,297 帧零溢出；G431 断电与 F405 失联双向跨板锁存；主站停跳双轴独立 0x0C 停机，冷重启 6 ms 同步锁存不自启；拔单端 120 Ω 短线零错帧", level: "bench" },
      { core: false, category: "can", name: "超时、拔线锁存与 TX Queue 上报", result: "运动超时 54.90 ms 进 QUICK_STOP、104.67 ms 回 IDLE；物理拔线锁 0x0C，重连观察 2 s 未自动重启；G431 新 TX Queue 固件单板 200 Hz 上报实收 6785 帧无溢出", level: "bench" },
      { core: false, category: "can", name: "物理并线与四级测地检查", result: "三板并线整线实测 60.5 Ω（G431 AGND 对 CN3-1 = 0.9 Ω），F405 B0505S 输出 5.22 V、复位 ENN = 3.3 V；单板断电隔离 OL，接共用 24 V 分线器联调实测 1.3 Ω（按共参考地台架口径记录）", level: "bench" },
      { core: true, category: "host", name: "电脑端单测、静态检查与复算", result: "foc-joint-servo 325/325 单测、can-motion-hub 9 套主机 C 测试（含双轴与 F405 从站）及 13 项生成区回归全通过；两仓 Cppcheck 与 Keil 编译均 0 Error / 0 Warning；Python 复算与标定自检脚本全通过", level: "host" },
    ],
    secondaryGallery: [
      {
        src: "assets/images/foc/iv_deadtime_fit.svg",
        title: "8 点双极性 I-V 拟合",
        caption: "分离出实板等效相电阻 0.317 Ω 和死区压降 0.29 V，拟合 R² = 0.9997。",
        alt: "8 点正反向稳态电流电压拟合图，过零处可见死区截距",
      },
      {
        src: "assets/images/foc/m3_step_sat035v.svg",
        title: "电压圆限幅与条件抗饱和",
        caption: "0.35 V 低压限幅下给 1.4 A 指令，连续 223 拍稳定钳位，退饱和无超调。",
        alt: "电压限幅与抗饱和测试波形，输出电压平台贴合 0.35 V",
      },
      {
        src: "assets/images/foc/m1_pwm_6ch_adc_sync.png",
        title: "互补 PWM 与双 ADC 同步采样",
        caption: "24 MHz 逻辑分析仪实测 6 路中心对齐互补 PWM、MCU 侧 500 ns 死区与波峰触发脉冲。",
        alt: "逻辑分析仪显示六路互补 PWM 与采样触发脉冲对齐",
      },
      {
        src: "assets/images/foc/m2_4_vf_openloop_watch.png",
        title: "开环 VF 带电机运行监测",
        caption: "24 V 带 42EM64 开环旋转，确认三相相序和采样极性，三相电流之和误差 0.045 A。",
        alt: "Keil Watch 窗口中的 VF 开环运行状态和三相电流读数",
      },
    ],
    boundaries: [
      "位置、速度与 CAN 运动实测均在 24 V 裸轴空载下完成；摆臂与反电动势法 Kt 间存在 -4.47%～-6.03% 跨法系统差（待独立校准表计复核三相电流采样增益），大惯量带载、再生制动吸能及 MIT 阻抗控制归入 v2.0 实测。",
      "0.008～0.010 rad 为驱动器自身 KTH7823 编码器闭环读数（反映重复性，非外部光学仪器绝对精度）；F405 步进误差为脉冲与编码器折算值之差。",
      "500 ns 为逻辑分析仪测得的 MCU 侧数字死区（非功率管栅极死区）；COMP1 硬件过流覆盖 W 相单向，软件过流覆盖三相双向；双 ADC 并行采样存在重叠窗口（ST ES0431 §2.5.11）。",
      "can-motion-hub 三板联调中，F405 按配置 A（原厂无 PB13 硬限位回读飞线）实测；单板隔离断电测得 OL，共用 24 V 分线器联调实测 1.3 Ω，按共参考地台架口径记录；急停延迟为 PA15 入槽到从站切力矩严格上界。",
      "协议采用参照 CiA 402 习惯的轻量级二进制精简六态机，不运行完整 CiA 301/402 协议栈。",
      "受控 Bus-Off 物理短接注入（待限能夹具到位）、1000 轮以上长尾压测、外置相电流探头测量与第 5 层机械停稳导出统计均归入后续深化项。",
      "CAN 0x000 急停广播属于功能级停机（非 SIL/PL STO）；在线交互台与 3D 模型仅作控制时序仿真和装机方案示意，不替代台架实测结论。",
    ],
  },
  background: {
    experience: {
      heading: "3 年机器人关节及工业伺服/步进驱动器研发经历",
      period: "2023.11 至 2026.11 · 嵌入式软件工程师（电机驱动与调试）",
      bullets: [
        "基于 [[STM32 / C / FreeRTOS]] 研发维护机器人关节及工业伺服、步进驱动器固件，**独立负责故障保护状态机、磁编码器零位校准与总线状态字映射**。",
        "核对 [[互补 PWM / 死区]] 与相电流/母线 ADC 零偏，借助示波器与逻辑分析仪调优滤波消隐窗口，**消除开波毛刺误报，排查高速失步与限位反接**。",
        "参与 [[CANopen（CiA 402 / PDO）]] 及 [[EtherCAT 主从联调]]，**定位并解决主站使能卡态、终端配置错误与总线丢帧**。",
        "配合试产与量产导入，维护烧录及四道 [[EOL 出厂自检门禁]]，**细化故障码分流贴片与装配异常，保障良率一致性**。",
      ],
    },
    skills: [
      { label: "电机控制", value: "独立手写 [[有感三环 FOC]]（20 kHz 电流 / 1 kHz 速位）、[[R/L/死区参数辨识]]、死区与齿槽前馈、抗饱和与 [[片内 FRA 扫频]]；闭环步进规划。" },
      { label: "MCU 与实时", value: "精通 [[STM32（G4 / F4 / G0 / F1）]] 互补 PWM、双 ADC 注入采样、硬件比较器封波与 [[FreeRTOS 实时调度]]；反汇编查热点、[[CCMRAM]] 优化与栈深审计。" },
      { label: "硬件与编码器", value: "能读懂[[驱动板原理图与芯片手册]]，三相桥下桥采样、功率保护与限位联锁调试；[[磁编码器（SPI + ABZ）]] 零位校准与异常排查。" },
      { label: "总线与通信", value: "精通 [[Classic CAN 500 kbps]] 高负载抢占、跨节点互锁与防 ABA 状态机；具备 [[CANopen（CiA 402）/ EtherCAT]] 主从联调经验；熟悉 SPI / I²C / UART。" },
      { label: "工程与测试", value: "坚持 [[零 HAL 纯 C 分层]]、[[GCC Mock 单测与 Cppcheck]] 静态检查；熟练使用 Keil、CubeMX、GitLab、[[Python 复算建模]]、示波器、逻辑分析仪与 PCAN-USB。" },
    ],
  },
};
