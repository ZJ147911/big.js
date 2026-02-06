import { stringify } from '../stringify';
import type { BigInstance } from '../types';

/**
 * 返回表示当前 Big 值的字符串
 * 如果当前 Big 的正指数大于或等于 Big.PE，或负指数小于或等于 Big.NE，返回指数表示法
 * 省略负零的符号
 * @param x - Big 数字实例
 * @returns 字符串表示，可能使用指数表示法
 */
export function toString(x: BigInstance): string {
  const Big = x.constructor as any;
  return stringify(x, x.e <= Big.NE || x.e >= Big.PE, !!x.c[0]);
}

// toJSON 使用相同实现
export const toJSON = toString;
