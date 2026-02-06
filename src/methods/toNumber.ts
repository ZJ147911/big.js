import { NAME } from '../constants';
import { stringify } from '../stringify';
import type { BigInstance } from '../types';

/**
 * 返回当前 Big 作为原始数字的值
 * 如果 Big.strict 为 true，且转换后的数字无法精确表示原值，将抛出错误
 * @param x - Big 数字实例
 * @returns JavaScript 数字
 * @throws 如果 Big.strict 为 true 且转换不精确，抛出错误
 */
export function toNumber(x: BigInstance): number {
  const n = +stringify(x, true, true);
  if ((x.constructor as any).strict === true) {
    const eq = (x.constructor as any).prototype.eq;
    if (!eq.call(x, n.toString())) {
      throw Error(NAME + 'Imprecise conversion');
    }
  }
  return n;
}
