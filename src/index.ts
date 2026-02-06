/*
 *  big.js v7.0.1
 *  一个小型、快速、易用的任意精度十进制算术库
 *  Copyright (c) 2025 Michael Mclaughlin
 *  https://github.com/MikeMcl/big.js/LICENCE.md
 */
import { BigClass } from './Big';

// 导出 Big
const Big = BigClass;

// 设置默认导出和命名导出
(Big as any).default = Big;
(Big as any).Big = Big;

// 只使用默认导出，避免混合导出警告
export default Big;
