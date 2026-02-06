import { NAME } from '../constants';
import { stringify } from '../stringify';
import type { BigInstance } from '../types';

/**
 * 返回表示当前 Big 值的字符串
 * 如果当前 Big 的正指数大于或等于 Big.PE，或负指数小于或等于 Big.NE，返回指数表示法
 * 包含负零的符号
 * @param x - Big 数字实例
 * @returns 字符串表示，可能使用指数表示法
 * @throws 如果 Big.strict 为 true，抛出错误（valueOf 在严格模式下被禁用）
 */
export function valueOf(x: BigInstance): string {
  const Big = x.constructor as any;
  if (Big.strict === true) {
    throw Error(NAME + 'valueOf disallowed');
  }
  return stringify(x, x.e <= Big.NE || x.e >= Big.PE, true);
}
