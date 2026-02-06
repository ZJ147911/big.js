import type { BigInstance } from '../types';

/**
 * 判断当前 Big 的值是否大于或等于 Big y 的值
 * @param x - 第一个 Big 数字实例
 * @param y - 第二个 Big 数字实例或可转换为 Big 的值
 * @returns 如果 x >= y 返回 true，否则返回 false
 */
export function gte(x: BigInstance, y: BigInstance | number | string | bigint): boolean {
  const cmp = (x.constructor as any).prototype.cmp;
  return cmp.call(x, y) > -1;
}
