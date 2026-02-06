import type { BigInstance } from '../types';

/**
 * 返回一个新 Big，其值为当前 Big 加上 Big y 的值
 * @param x - 第一个 Big 数字实例
 * @param y - 第二个 Big 数字实例或可转换为 Big 的值
 * @returns 新的 Big 实例，值为 x + y
 */
export function plus(x: BigInstance, y: BigInstance | number | string | bigint): BigInstance {
  let exponentDiff: number, carry: number, temp: number[];
  const Big = x.constructor as any;

  const yInstance = new Big(y as any) as BigInstance;

  // 符号不同？
  if (x.s != yInstance.s) {
    yInstance.s = -yInstance.s;
    const minus = (x.constructor as any).prototype.minus;
    return minus.call(x, yInstance);
  }

  let xExp = x.e;
  let xCoeff = x.c;
  let yExp = yInstance.e;
  let yCoeff = yInstance.c;

  // 任一为零？
  if (!xCoeff[0] || !yCoeff[0]) {
    if (!yCoeff[0]) {
      if (xCoeff[0]) {
        return new Big(x) as BigInstance;
      } else {
        yInstance.s = x.s;
      }
    }
    return yInstance;
  }

  xCoeff = xCoeff.slice();

  // 前置零以等化指数
  // 注意：reverse 比 unshift 快
  if (exponentDiff = xExp - yExp) {
    if (exponentDiff > 0) {
      yExp = xExp;
      temp = yCoeff;
    } else {
      exponentDiff = -exponentDiff;
      temp = xCoeff;
    }

    temp.reverse();
    for (let zeroCount = exponentDiff; zeroCount--;) temp.push(0);
    temp.reverse();
  }

  // 将 xCoeff 指向较长的数组
  if (xCoeff.length - yCoeff.length < 0) {
    temp = yCoeff;
    yCoeff = xCoeff;
    xCoeff = temp;
  }

  let yLength = yCoeff.length;

  // 只从 yCoeff.length - 1 开始相加，因为 xCoeff 的进一步数字可以保持不变
  for (carry = 0; yLength; xCoeff[yLength] %= 10) {
    yLength--;
    carry = (xCoeff[yLength] = xCoeff[yLength] + yCoeff[yLength] + carry) / 10 | 0;
  }

  // 不需要检查零，因为 +x + +y != 0 && -x + -y != 0

  if (carry) {
    xCoeff.unshift(carry);
    ++yExp;
  }

  // 移除尾随零
  for (let index = xCoeff.length; xCoeff[--index] === 0;) xCoeff.pop();

  yInstance.c = xCoeff;
  yInstance.e = yExp;

  return yInstance;
}

// 别名
export const add = plus;
