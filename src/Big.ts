import { DP, RM, NE, PE, STRICT, INVALID, UNDEFINED } from './constants';
import { parse } from './parse';
import type { BigInstance, BigConstructor } from './types';

// 导入所有方法
import * as methods from './methods';

/**
 * Big 类 - 一个用于任意精度十进制算术的类
 *
 * 用于处理需要高精度的数学运算，避免 JavaScript 浮点数精度问题
 *
 * @example
 * ```typescript
 * const x = new Big(0.1);
 * const y = new Big(0.2);
 * const result = x.plus(y); // 0.3，而不是 0.30000000000000004
 * ```
 */
export class Big implements BigInstance {
  /** 符号: -1 表示负数，1 表示正数 */
  s!: number;
  /** 指数: 表示小数点的位置 */
  e!: number;
  /** 系数: 数字数组，表示有效数字 */
  c!: number[];

  /** 默认小数位数：涉及除法运算结果的最大小数位数 */
  static DP: number = DP;
  /** 默认舍入模式：0 (向下), 1 (四舍五入), 2 (四舍六入五成双) 或 3 (向上) */
  static RM: number = RM;
  /** 负指数阈值：当指数小于等于此值时，toString 返回指数表示法 */
  static NE: number = NE;
  /** 正指数阈值：当指数大于等于此值时，toString 返回指数表示法 */
  static PE: number = PE;
  /** 严格模式：为 true 时，对精度损失会抛出错误 */
  static strict: boolean = STRICT;
  /** 舍入模式：向下舍入（向零舍入） */
  static roundDown: number = 0;
  /** 舍入模式：四舍五入（向最近邻舍入，等距时向上舍入） */
  static roundHalfUp: number = 1;
  /** 舍入模式：四舍六入五成双（向最近邻舍入，等距时向偶数舍入） */
  static roundHalfEven: number = 2;
  /** 舍入模式：向上舍入（远离零舍入） */
  static roundUp: number = 3;

  /**
   * Big 构造函数
   * 创建并返回一个新的 Big 数字对象实例
   *
   * @param n - 数值，可以是数字、字符串、BigInt 或另一个 Big 实例
   * @example
   * ```typescript
   * const x = new Big(123);
   * const y = new Big('123.456');
   * const z = new Big(x); // 复制
   * ```
   * @throws 如果 Big.strict 为 true 且传入的值不是字符串或 BigInt，抛出 TypeError
   * @throws 如果传入的字符串不是有效的数字格式，抛出 Error
   */
  constructor(n?: number | string | bigint | BigInstance) {
    // 复制
    if (n instanceof Big) {
      this.s = n.s;
      this.e = n.e;
      this.c = n.c.slice();
    } else {
      if (typeof n !== 'string') {
        if (Big.strict === true && typeof n !== 'bigint') {
          throw TypeError(INVALID + 'value');
        }

        // 负零？
        n = n === 0 && 1 / (n as number) < 0 ? '-0' : String(n);
      }

      parse(this, n as string);
    }
  }

  // 方法实现
  abs(): BigInstance {
    return methods.abs(this);
  }

  cmp(y: BigInstance | number | string | bigint): number {
    return methods.cmp(this, y);
  }

  div(y: BigInstance | number | string | bigint): BigInstance {
    return methods.div(this, y);
  }

  eq(y: BigInstance | number | string | bigint): boolean {
    return methods.eq(this, y);
  }

  gt(y: BigInstance | number | string | bigint): boolean {
    return methods.gt(this, y);
  }

  gte(y: BigInstance | number | string | bigint): boolean {
    return methods.gte(this, y);
  }

  lt(y: BigInstance | number | string | bigint): boolean {
    return methods.lt(this, y);
  }

  lte(y: BigInstance | number | string | bigint): boolean {
    return methods.lte(this, y);
  }

  minus(y: BigInstance | number | string | bigint): BigInstance {
    return methods.minus(this, y);
  }

  sub(y: BigInstance | number | string | bigint): BigInstance {
    return this.minus(y);
  }

  mod(y: BigInstance | number | string | bigint): BigInstance {
    return methods.mod(this, y);
  }

  neg(): BigInstance {
    return methods.neg(this);
  }

  plus(y: BigInstance | number | string | bigint): BigInstance {
    return methods.plus(this, y);
  }

  add(y: BigInstance | number | string | bigint): BigInstance {
    return this.plus(y);
  }

  pow(n: number): BigInstance {
    return methods.pow(this, n);
  }

  prec(sd: number, rm?: number): BigInstance {
    return methods.prec(this, sd, rm);
  }

  round(dp?: number, rm?: number): BigInstance {
    return methods.roundMethod(this, dp, rm);
  }

  sqrt(): BigInstance {
    return methods.sqrt(this);
  }

  times(y: BigInstance | number | string | bigint): BigInstance {
    return methods.times(this, y);
  }

  mul(y: BigInstance | number | string | bigint): BigInstance {
    return this.times(y);
  }

  toExponential(dp?: number, rm?: number): string {
    return methods.toExponential(this, dp, rm);
  }

  toFixed(dp?: number, rm?: number): string {
    return methods.toFixed(this, dp, rm);
  }

  toJSON(): string {
    return methods.toJSON(this);
  }

  toString(): string {
    return methods.toString(this);
  }

  toNumber(): number {
    return methods.toNumber(this);
  }

  toPrecision(sd?: number, rm?: number): string {
    return methods.toPrecision(this, sd, rm);
  }

  valueOf(): string {
    return methods.valueOf(this);
  }
}

/**
 * 创建函数形式的构造函数，支持不使用 new 调用
 * @param n - 数值，可以是数字、字符串、BigInt 或另一个 Big 实例
 * @returns Big 实例
 * @internal
 */
function BigConstructor(n?: number | string | bigint | BigInstance): BigInstance {
  return new Big(n);
}

// 复制静态属性到函数
Object.assign(BigConstructor, {
  DP: Big.DP,
  RM: Big.RM,
  NE: Big.NE,
  PE: Big.PE,
  strict: Big.strict,
  roundDown: Big.roundDown,
  roundHalfUp: Big.roundHalfUp,
  roundHalfEven: Big.roundHalfEven,
  roundUp: Big.roundUp,
  prototype: Big.prototype
});

// 类型断言
export const BigClass = BigConstructor as any as BigConstructor;
