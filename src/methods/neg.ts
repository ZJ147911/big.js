import type { BigInstance } from '../types';

/**
 * 返回一个新 Big，其值为当前 Big 的负值
 * @param x - Big 数字实例
 * @returns 新的 Big 实例，值为 -x
 */
export function neg(x: BigInstance): BigInstance {
  const result = new (x.constructor as any)(x) as BigInstance;
  result.s = -x.s;
  return result;
}
