import type { BigInstance } from '../types';

/**
 * 比较两个 Big 数字的值
 * @param x - 第一个 Big 数字实例
 * @param y - 第二个 Big 数字实例或可转换为 Big 的值
 * @returns 如果 x > y 返回 1，如果 x < y 返回 -1，如果 x === y 返回 0
 */
export function cmp(x: BigInstance, y: BigInstance | number | string | bigint): number {
  let isNegative: boolean;
  const xCoeff = x.c;
  const yInstance = new (x.constructor as any)(y) as BigInstance;
  const yCoeff = yInstance.c;
  const xSign = x.s;
  let ySign = yInstance.s;
  const xExp = x.e;
  const yExp = yInstance.e;

  // 任一为零？
  if (!xCoeff[0] || !yCoeff[0]) return !xCoeff[0] ? !yCoeff[0] ? 0 : -ySign : xSign;

  // 符号不同？
  if (xSign != ySign) return xSign;

  isNegative = xSign < 0;

  // 比较指数
  if (xExp != yExp) return xExp > yExp ? (isNegative ? -1 : 1) : (isNegative ? 1 : -1);

  const xLength = xCoeff.length;
  const yLength = yCoeff.length;
  const minLength = xLength < yLength ? xLength : yLength;

  // 逐位比较
  for (let index = 0; index < minLength; index++) {
    if (xCoeff[index] != yCoeff[index]) return xCoeff[index] > yCoeff[index] ? (isNegative ? -1 : 1) : (isNegative ? 1 : -1);
  }

  // 比较长度
  return xLength == yLength ? 0 : xLength > yLength ? (isNegative ? -1 : 1) : (isNegative ? 1 : -1);
}
