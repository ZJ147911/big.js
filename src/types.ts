/**
 * big.js 的类型定义
 */

/**
 * Big 数字实例接口
 * 表示一个任意精度的十进制数字
 */
export interface BigInstance {
  /** 符号: -1 表示负数，1 表示正数 */
  s: number;
  /** 指数: 表示小数点的位置 */
  e: number;
  /** 系数: 数字数组，表示有效数字 */
  c: number[];

  // 数学运算方法
  abs(): BigInstance;
  cmp(y: BigInstance | number | string | bigint): number;
  div(y: BigInstance | number | string | bigint): BigInstance;
  eq(y: BigInstance | number | string | bigint): boolean;
  gt(y: BigInstance | number | string | bigint): boolean;
  gte(y: BigInstance | number | string | bigint): boolean;
  lt(y: BigInstance | number | string | bigint): boolean;
  lte(y: BigInstance | number | string | bigint): boolean;
  minus(y: BigInstance | number | string | bigint): BigInstance;
  sub(y: BigInstance | number | string | bigint): BigInstance;
  mod(y: BigInstance | number | string | bigint): BigInstance;
  neg(): BigInstance;
  plus(y: BigInstance | number | string | bigint): BigInstance;
  add(y: BigInstance | number | string | bigint): BigInstance;
  pow(n: number): BigInstance;
  prec(sd: number, rm?: number): BigInstance;
  round(dp?: number, rm?: number): BigInstance;
  sqrt(): BigInstance;
  times(y: BigInstance | number | string | bigint): BigInstance;
  mul(y: BigInstance | number | string | bigint): BigInstance;
  toExponential(dp?: number, rm?: number): string;
  toFixed(dp?: number, rm?: number): string;
  toJSON(): string;
  toString(): string;
  toNumber(): number;
  toPrecision(sd?: number, rm?: number): string;
  valueOf(): string;
}

/**
 * Big 构造函数接口
 * 支持使用 new 调用或不使用 new 调用
 */
export interface BigConstructor {
  /** 使用 new 调用构造函数 */
  new (value?: number | string | bigint | BigInstance): BigInstance;
  /** 不使用 new 调用构造函数 */
  (value?: number | string | bigint | BigInstance): BigInstance;
  /** 默认小数位数 */
  DP: number;
  /** 默认舍入模式 */
  RM: number;
  /** 负指数阈值 */
  NE: number;
  /** 正指数阈值 */
  PE: number;
  /** 严格模式 */
  strict: boolean;
  /** 舍入模式：向下 */
  roundDown: number;
  /** 舍入模式：四舍五入 */
  roundHalfUp: number;
  /** 舍入模式：四舍六入五成双 */
  roundHalfEven: number;
  /** 舍入模式：向上 */
  roundUp: number;
  /** 原型对象 */
  prototype: BigInstance;
  /** 默认导出 */
  default?: BigConstructor;
  /** Big 属性（用于兼容性） */
  Big?: BigConstructor;
}
