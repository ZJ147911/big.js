import type { BigInstance } from '../types';

/**
 * 返回一个新 Big，其值为当前 Big 乘以 Big y 的值
 * @param x - 第一个 Big 数字实例
 * @param y - 第二个 Big 数字实例或可转换为 Big 的值
 * @returns 新的 Big 实例，值为 x * y
 */
export function times(x: BigInstance, y: BigInstance | number | string | bigint): BigInstance {
  let resultCoeff: number[];
  const Big = x.constructor as any;
  let xCoeff = x.c;
  const yInstance = new Big(y as any) as BigInstance;
  let yCoeff = yInstance.c;
  let xLength = xCoeff.length;
  let yLength = yCoeff.length;
  const xExp = x.e;
  let yExp = yInstance.e;

  // 确定结果的符号
  yInstance.s = x.s == yInstance.s ? 1 : -1;

  // 任一为零？返回带符号的 0
  if (!xCoeff[0] || !yCoeff[0]) {
    yInstance.c = [yInstance.e = 0];
    return yInstance;
  }

  // 将结果指数初始化为 x.e + y.e
  yInstance.e = xExp + yExp;

  // 如果数组 xCoeff 的数字少于 yCoeff，交换 xCoeff 和 yCoeff，以及长度
  if (xLength < yLength) {
    const temp = xCoeff;
    xCoeff = yCoeff;
    yCoeff = temp;
    const tempLength = xLength;
    xLength = yLength;
    yLength = tempLength;
    const tempExp = xExp;
    yExp = tempExp;
  }

  // 用零初始化结果的系数数组
  let resultLength = xLength + yLength;
  resultCoeff = new Array(resultLength);
  for (let index = resultLength; index--;) resultCoeff[index] = 0;

  // 相乘
  // 从 yLength 开始
  for (let yIndex = yLength; yIndex--;) {
    let carry = 0;

    // 从 xLength + yIndex 到 yIndex
    for (let resultIndex = xLength + yIndex; resultIndex > yIndex;) {
      resultIndex--;

      // 此数字位置的当前乘积和，加上进位
      carry = resultCoeff[resultIndex] + yCoeff[yIndex] * xCoeff[resultIndex - yIndex - 1] + carry;
      resultCoeff[resultIndex] = carry % 10;

      // 进位
      carry = carry / 10 | 0;
    }

    resultCoeff[yIndex] = carry;
  }

  // 如果有最终进位，增加结果指数，否则移除前导零
  if (resultCoeff[0]) ++yInstance.e;
  else resultCoeff.shift();

  // 移除尾随零
  for (let index = resultCoeff.length; !resultCoeff[--index];) resultCoeff.pop();
  yInstance.c = resultCoeff;

  return yInstance;
}

// 别名
export const mul = times;
