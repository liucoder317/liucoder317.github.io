# liucoder317 工程作品集

[在线查看](https://liucoder317.github.io/) · [GitHub 个人主页](https://github.com/liucoder317) · [foc-joint-servo](https://github.com/liucoder317/foc-joint-servo) · [can-motion-hub](https://github.com/liucoder317/can-motion-hub)

纯静态 HTML、CSS 和 JavaScript，无需构建，可直接通过本地 HTTP 服务或离线打开 `index.html` 浏览。采用浅色工程规格书排版，点击波形与架构图可全屏查看原图。

## 数据来源与同步口径

- 电机控制与单板实测数据同步自 [`foc-joint-servo/docs/test-log.md`](https://github.com/liucoder317/foc-joint-servo/blob/main/docs/test-log.md) 与对应 SVG 波形图（分段 ZOH 修正 Z 离散模型：预测带宽 `636.0 Hz`，阶跃 RMSE `0.0184 A`）。
- 三板通电联调、75～80% 负载 100 轮双轴急停延迟分布与 399 万拍全 ISR 脉宽同步自 [`can-motion-hub/docs/test-log.md`](https://github.com/liucoder317/can-motion-hub/blob/main/docs/test-log.md)。
- `demos/` 下的三个单文件交互页（`foc-svpwm-timing-lab.html` 时序仿真实验台与两套 Three.js 硬件装配/三板拓扑评审页）用于原理与方案评审，不替代实测验收结论。

## 维护说明

1. 页面文本、实测表与图集集中在 `assets/js/profile-data.js` 维护；同步上游实测 SVG 时，一并核对图注与版本号（`index.html` 中 `?v=`）。
2. 修改后在桌面端与 `390×844` 移动端核验单行导航、波形切换、实测表筛选和大图灯箱，确保无横向溢出与口径漂移。
