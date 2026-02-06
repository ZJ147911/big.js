/*
 *  big.js v7.0.1
 *  一个小型、快速、易用的任意精度十进制算术库
 *  Copyright (c) 2025 Michael Mclaughlin
 *  https://github.com/MikeMcl/big.js/LICENCE.md
 */

/************************************** 可编辑的默认值 *****************************************/

/**
 * 涉及除法运算结果的最大小数位数 (DP)：div、sqrt 和 pow（负指数）
 * 范围：0 到 MAX_DP
 */
export const DP = 20;

/**
 * 用于舍入到上述小数位数的舍入模式 (RM)
 *
 * - 0: 向零舍入（即截断，不舍入）(ROUND_DOWN)
 * - 1: 向最近邻舍入，等距时向上舍入 (ROUND_HALF_UP)
 * - 2: 向最近邻舍入，等距时向偶数舍入 (ROUND_HALF_EVEN)
 * - 3: 远离零舍入 (ROUND_UP)
 */
export const RM = 1;

/**
 * DP 和 Big.DP 的最大值
 * 范围：0 到 1000000
 */
export const MAX_DP = 1E6;

/**
 * pow 方法的指数参数的最大幅度
 * 范围：1 到 1000000
 */
export const MAX_POWER = 1E6;

/**
 * 负指数 (NE)，当指数小于等于此值时，toString 返回指数表示法
 * (JavaScript 数字: -7)
 * -1000000 是 Big 的最小推荐指数值
 * 范围：0 到 -1000000
 */
export const NE = -7;

/**
 * 正指数 (PE)，当指数大于等于此值时，toString 返回指数表示法
 * (JavaScript 数字: 21)
 * 1000000 是 Big 的最大推荐指数值，但不强制执行此限制
 * 范围：0 到 1000000
 */
export const PE = 21;

/**
 * 严格模式
 * 当为 true 时，如果向 Big 构造函数传递原始数字，
 * 或调用 valueOf，或对无法在不损失精度的情况下转换为原始数字的 Big 调用 toNumber，
 * 将抛出错误
 */
export const STRICT = false;

/**************************************************************************************************/

/** 错误消息前缀 */
export const NAME = '[big.js] ';
/** 无效值错误消息 */
export const INVALID = NAME + 'Invalid ';
/** 无效小数位数错误消息 */
export const INVALID_DP = INVALID + 'decimal places';
/** 无效舍入模式错误消息 */
export const INVALID_RM = INVALID + 'rounding mode';
/** 除以零错误消息 */
export const DIV_BY_ZERO = NAME + 'Division by zero';

/** 共享的原型对象（已废弃，保留用于兼容性） */
export const P = {};

/** undefined 的常量引用 */
export const UNDEFINED = void 0;
/** 匹配有效数字字符串的正则表达式 */
export const NUMERIC = /^-?(\d+(\.\d*)?|\.\d+)(e[+-]?\d+)?$/i;
