import type { BigInstance } from '../types';

/**
 * 返回一个新 Big，其值为当前 Big 减去 Big y 的值
 * @param x - 被减数 Big 数字实例
 * @param y - 减数 Big 数字实例或可转换为 Big 的值
 * @returns 新的 Big 实例，值为 x - y
 */
export function minus(x: BigInstance, y: BigInstance | number | string | bigint): BigInstance {
  let index: number, length: number, temp: number[];
  let xLessThanY: boolean;
  const Big = x.constructor as any;
  const xSign = x.s;
  const yInstance = new Big(y as any) as BigInstance;
  let ySign = yInstance.s;

  // 符号不同？
  if (xSign != ySign) {
    yInstance.s = -ySign;
    const plus = (x.constructor as any).prototype.plus;
    return plus.call(x, yInstance);
  }

  let xCoeff = x.c.slice();
  let xExp = x.e;
  let yCoeff = yInstance.c;
  let yExp = yInstance.e;

  // 任一为零？
  if (!xCoeff[0] || !yCoeff[0]) {
    if (yCoeff[0]) {
      yInstance.s = -ySign;
    } else if (xCoeff[0]) {
      return new Big(x) as BigInstance;
    } else {
      yInstance.s = 1;
    }
    return yInstance;
  }

  // 确定哪个数字更大。前置零以等化指数
  let exponentDiff = xExp - yExp;
  if (exponentDiff) {

    if (xLessThanY = exponentDiff < 0) {
      exponentDiff = -exponentDiff;
      temp = xCoeff;
    } else {
      yExp = xExp;
      temp = yCoeff;
    }

    temp.reverse();
    for (let zeroCount = exponentDiff; zeroCount--;) temp.push(0);
    temp.reverse();
  } else {

    // 指数相等。逐位检查
    length = ((xLessThanY = xCoeff.length < yCoeff.length) ? xCoeff : yCoeff).length;

    for (exponentDiff = index = 0; index < length; index++) {
      if (xCoeff[index] != yCoeff[index]) {
        xLessThanY = xCoeff[index] < yCoeff[index];
        break;
      }
    }
  }

  // x < y？将 xCoeff 指向较大数字的数组
  if (xLessThanY) {
    temp = xCoeff;
    xCoeff = yCoeff;
    yCoeff = temp;
    yInstance.s = -yInstance.s;
  }

  /*
   * 如果 xCoeff 较短，追加零。如果 yCoeff 较短，不需要添加零，因为减法只需要从 yCoeff.length 开始
   */
  const yLength = yCoeff.length;
  const xLength = xCoeff.length;
  if ((length = yLength - xLength) > 0) {
    for (let zeroCount = length; zeroCount--;) xCoeff[xLength + zeroCount] = 0;
  }

  // 从 xCoeff 中减去 yCoeff
  for (index = xCoeff.length; index > exponentDiff;) {
    index--;
    if (xCoeff[index] < yCoeff[index]) {
      let borrowIndex = index;
      for (; borrowIndex && !xCoeff[--borrowIndex];) xCoeff[borrowIndex] = 9;
      --xCoeff[borrowIndex];
      xCoeff[index] += 10;
    }

    xCoeff[index] -= yCoeff[index];
  }

  // 移除尾随零
  for (index = xCoeff.length; xCoeff[--index] === 0;) xCoeff.pop();

  // 移除前导零并相应调整指数
  for (; xCoeff[0] === 0;) {
    xCoeff.shift();
    --yExp;
  }

  if (!xCoeff[0]) {

    // n - n = +0
    yInstance.s = 1;

    // 结果必须为零
    xCoeff = [yExp = 0];
  }

  yInstance.c = xCoeff;
  yInstance.e = yExp;

  return yInstance;
}

// 别名
export const sub = minus;
