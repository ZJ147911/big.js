/*
 *  big.js v7.0.1
 *  一个小型、快速、易用的任意精度十进制算术库
 *  Copyright (c) 2025 Michael Mclaughlin
 *  https://github.com/MikeMcl/big.js/LICENCE.md
 */
/*
 *  big.js v7.0.1
 *  一个小型、快速、易用的任意精度十进制算术库
 *  Copyright (c) 2025 Michael Mclaughlin
 *  https://github.com/MikeMcl/big.js/LICENCE.md
 */
/************************************** 可编辑的默认值 *****************************************/
/**
 * 涉及除法运算结果的最大小数位数 (DP)：div、sqrt 和 pow（负指数）
 * 范围：0 到 MAX_DP
 */
const DP = 20;
/**
 * 用于舍入到上述小数位数的舍入模式 (RM)
 *
 * - 0: 向零舍入（即截断，不舍入）(ROUND_DOWN)
 * - 1: 向最近邻舍入，等距时向上舍入 (ROUND_HALF_UP)
 * - 2: 向最近邻舍入，等距时向偶数舍入 (ROUND_HALF_EVEN)
 * - 3: 远离零舍入 (ROUND_UP)
 */
const RM = 1;
/**
 * DP 和 Big.DP 的最大值
 * 范围：0 到 1000000
 */
const MAX_DP = 1E6;
/**
 * pow 方法的指数参数的最大幅度
 * 范围：1 到 1000000
 */
const MAX_POWER = 1E6;
/**
 * 负指数 (NE)，当指数小于等于此值时，toString 返回指数表示法
 * (JavaScript 数字: -7)
 * -1000000 是 Big 的最小推荐指数值
 * 范围：0 到 -1000000
 */
const NE = -7;
/**
 * 正指数 (PE)，当指数大于等于此值时，toString 返回指数表示法
 * (JavaScript 数字: 21)
 * 1000000 是 Big 的最大推荐指数值，但不强制执行此限制
 * 范围：0 到 1000000
 */
const PE = 21;
/**
 * 严格模式
 * 当为 true 时，如果向 Big 构造函数传递原始数字，
 * 或调用 valueOf，或对无法在不损失精度的情况下转换为原始数字的 Big 调用 toNumber，
 * 将抛出错误
 */
const STRICT = false;
/**************************************************************************************************/
/** 错误消息前缀 */
const NAME = '[big.js] ';
/** 无效值错误消息 */
const INVALID = NAME + 'Invalid ';
/** 无效小数位数错误消息 */
const INVALID_DP = INVALID + 'decimal places';
/** 无效舍入模式错误消息 */
const INVALID_RM = INVALID + 'rounding mode';
/** 除以零错误消息 */
const DIV_BY_ZERO = NAME + 'Division by zero';
/** undefined 的常量引用 */
const UNDEFINED = void 0;
/** 匹配有效数字字符串的正则表达式 */
const NUMERIC = /^-?(\d+(\.\d*)?|\.\d+)(e[+-]?\d+)?$/i;

/**
 * 解析传递给 Big 构造函数的数字或字符串值
 * @param x - Big 数字实例，将被填充解析结果
 * @param n - 要解析的数值字符串
 * @returns 解析后的 Big 实例（即 x）
 * @throws 如果 n 不是有效的数字字符串，抛出错误
 */
function parse(x, n) {
    let exponent, index, numberLength;
    if (!NUMERIC.test(n)) {
        throw Error(INVALID + 'number');
    }
    // 确定符号
    x.s = n.charAt(0) == '-' ? (n = n.slice(1), -1) : 1;
    // 小数点？
    if ((exponent = n.indexOf('.')) > -1)
        n = n.replace('.', '');
    // 指数形式？
    if ((index = n.search(/e/i)) > 0) {
        // 确定指数
        if (exponent < 0)
            exponent = index;
        exponent += +n.slice(index + 1);
        n = n.substring(0, index);
    }
    else if (exponent < 0) {
        // 整数
        exponent = n.length;
    }
    numberLength = n.length;
    // 确定前导零
    for (index = 0; index < numberLength && n.charAt(index) == '0';)
        ++index;
    if (index == numberLength) {
        // 零
        x.c = [x.e = 0];
    }
    else {
        // 确定尾随零
        for (; numberLength > 0 && n.charAt(--numberLength) == '0';)
            ;
        x.e = exponent - index - 1;
        x.c = [];
        // 将字符串转换为数字数组，去除前导/尾随零
        for (exponent = 0; index <= numberLength;)
            x.c[exponent++] = +n.charAt(index++);
    }
    return x;
}

/**
 * 返回一个新 Big，其值为当前 Big 的绝对值
 * @param x - Big 数字实例
 * @returns 新的 Big 实例，值为 x 的绝对值
 */
function abs(x) {
    const result = new x.constructor(x);
    result.s = 1;
    return result;
}

/**
 * 比较两个 Big 数字的值
 * @param x - 第一个 Big 数字实例
 * @param y - 第二个 Big 数字实例或可转换为 Big 的值
 * @returns 如果 x > y 返回 1，如果 x < y 返回 -1，如果 x === y 返回 0
 */
function cmp(x, y) {
    let isNegative;
    const xCoeff = x.c;
    const yInstance = new x.constructor(y);
    const yCoeff = yInstance.c;
    const xSign = x.s;
    let ySign = yInstance.s;
    const xExp = x.e;
    const yExp = yInstance.e;
    // 任一为零？
    if (!xCoeff[0] || !yCoeff[0])
        return !xCoeff[0] ? !yCoeff[0] ? 0 : -ySign : xSign;
    // 符号不同？
    if (xSign != ySign)
        return xSign;
    isNegative = xSign < 0;
    // 比较指数
    if (xExp != yExp)
        return xExp > yExp ? (isNegative ? -1 : 1) : (isNegative ? 1 : -1);
    const xLength = xCoeff.length;
    const yLength = yCoeff.length;
    const minLength = xLength < yLength ? xLength : yLength;
    // 逐位比较
    for (let index = 0; index < minLength; index++) {
        if (xCoeff[index] != yCoeff[index])
            return xCoeff[index] > yCoeff[index] ? (isNegative ? -1 : 1) : (isNegative ? 1 : -1);
    }
    // 比较长度
    return xLength == yLength ? 0 : xLength > yLength ? (isNegative ? -1 : 1) : (isNegative ? 1 : -1);
}

/*
 * 使用舍入模式 rm 将 Big x 舍入到最多 sd 位有效数字
 *
 * x {Big} 要舍入的 Big
 * sd {number} 有效数字：整数，0 到 MAX_DP（含）
 * rm {number} 舍入模式：0 (向下), 1 (四舍五入), 2 (四舍六入五成双) 或 3 (向上)
 * [more] {boolean} 除法的结果是否被截断
 */
function round(x, sd, rm, more) {
    const xc = x.c;
    if (rm === UNDEFINED)
        rm = x.constructor.RM;
    if (rm !== 0 && rm !== 1 && rm !== 2 && rm !== 3) {
        throw Error(INVALID_RM);
    }
    if (sd < 1) {
        const shouldRoundUp = rm === 3 && (more || !!xc[0]) || sd === 0 && (rm === 1 && xc[0] >= 5 ||
            rm === 2 && (xc[0] > 5 || xc[0] === 5 && (more || xc[1] !== UNDEFINED)));
        more = !!shouldRoundUp;
        xc.length = 1;
        if (more) {
            // 1, 0.1, 0.01, 0.001, 0.0001 等
            x.e = x.e - sd + 1;
            xc[0] = 1;
        }
        else {
            // 零
            xc[0] = x.e = 0;
        }
    }
    else if (sd < xc.length) {
        // xc[sd] 是可能被向上舍入的数字之后的数字
        const shouldRoundUp = rm === 1 && xc[sd] >= 5 ||
            rm === 2 && (xc[sd] > 5 || xc[sd] === 5 &&
                (more || xc[sd + 1] !== UNDEFINED || (xc[sd - 1] & 1) !== 0)) ||
            rm === 3 && (more || !!xc[0]);
        more = !!shouldRoundUp;
        // 移除所需精度之后的任何数字
        xc.length = sd;
        // 向上舍入？
        if (more) {
            // 向上舍入可能意味着前一个数字也必须向上舍入
            for (; ++xc[--sd] > 9;) {
                xc[sd] = 0;
                if (sd === 0) {
                    ++x.e;
                    xc.unshift(1);
                    break;
                }
            }
        }
        // 移除尾随零
        for (sd = xc.length; !xc[--sd];)
            xc.pop();
    }
    return x;
}

/**
 * 返回一个新 Big，其值为当前 Big 除以 Big y 的值，必要时舍入
 * 最多保留 Big.DP 位小数，使用舍入模式 Big.RM
 * @param x - 被除数 Big 数字实例
 * @param y - 除数 Big 数字实例或可转换为 Big 的值
 * @returns 新的 Big 实例，值为 x / y
 */
function div(x, y) {
    const Big = x.constructor;
    const dividend = x.c; // 被除数
    const yInstance = new Big(y);
    const divisor = yInstance.c; // 除数
    const resultSign = x.s == yInstance.s ? 1 : -1;
    const dp = Big.DP;
    if (dp !== ~~dp || dp < 0 || dp > MAX_DP) {
        throw Error(INVALID_DP);
    }
    // 除数为零？
    if (!divisor[0]) {
        throw Error(DIV_BY_ZERO);
    }
    // 被除数为 0？返回 +-0
    if (!dividend[0]) {
        yInstance.s = resultSign;
        yInstance.c = [yInstance.e = 0];
        return yInstance;
    }
    let divisorLength, digit, comparison = 0, remainderIndex;
    const divisorWithLeadingZero = divisor.slice();
    let dividendIndex = divisorLength = divisor.length;
    const dividendLength = dividend.length;
    let remainder = dividend.slice(0, divisorLength); // 余数
    let remainderLength = remainder.length;
    const quotient = yInstance; // 商
    const quotientCoeff = [];
    quotient.c = quotientCoeff;
    let quotientIndex = 0;
    let precision = dp + (quotient.e = x.e - yInstance.e) + 1; // 结果的精度
    quotient.s = resultSign;
    let precisionLimit = precision < 0 ? 0 : precision;
    // 创建带前导零的除数版本
    divisorWithLeadingZero.unshift(0);
    // 添加零使余数与除数一样长
    for (; remainderLength++ < divisorLength;)
        remainder.push(0);
    do {
        // digit 是除数进入当前余数的次数
        for (digit = 0; digit < 10; digit++) {
            // 比较除数和余数
            if (divisorLength != (remainderLength = remainder.length)) {
                comparison = divisorLength > remainderLength ? 1 : -1;
            }
            else {
                comparison = 0;
                for (remainderIndex = 0; remainderIndex < divisorLength; remainderIndex++) {
                    if (divisor[remainderIndex] != remainder[remainderIndex]) {
                        comparison = divisor[remainderIndex] > remainder[remainderIndex] ? 1 : -1;
                        break;
                    }
                }
            }
            // 如果除数 < 余数，从余数中减去除数
            if (comparison < 0) {
                // 余数不能比除数长超过 1 位
                // 使用带额外前导零的除数来等长？
                const divisorToUse = remainderLength == divisorLength ? divisor : divisorWithLeadingZero;
                for (let remainderPos = remainderLength; remainderPos;) {
                    remainderPos--;
                    if (remainder[remainderPos] < divisorToUse[remainderPos]) {
                        remainderIndex = remainderPos;
                        for (; remainderIndex && !remainder[--remainderIndex];)
                            remainder[remainderIndex] = 9;
                        --remainder[remainderIndex];
                        remainder[remainderPos] += 10;
                    }
                    remainder[remainderPos] -= divisorToUse[remainderPos];
                }
                for (; !remainder[0];)
                    remainder.shift();
            }
            else {
                break;
            }
        }
        // 将数字 digit 添加到结果数组
        quotientCoeff[quotientIndex++] = (comparison !== 0) ? digit : ++digit;
        // 更新余数
        if (remainder[0] && comparison)
            remainder[remainderLength] = dividend[dividendIndex] || 0;
        else
            remainder = [dividend[dividendIndex]];
    } while ((dividendIndex++ < dividendLength || remainder[0] !== undefined) && precisionLimit--);
    // 前导零？如果结果只是零（quotientIndex == 1），不要移除
    if (!quotientCoeff[0] && quotientIndex != 1) {
        // 不能有超过一个零
        quotientCoeff.shift();
        quotient.e--;
        precision--;
    }
    // 舍入？
    if (quotientIndex > precision)
        round(quotient, precision, Big.RM, remainder[0] !== undefined);
    return quotient;
}

/**
 * 判断当前 Big 的值是否等于 Big y 的值
 * @param x - 第一个 Big 数字实例
 * @param y - 第二个 Big 数字实例或可转换为 Big 的值
 * @returns 如果 x === y 返回 true，否则返回 false
 */
function eq(x, y) {
    const cmp = x.constructor.prototype.cmp;
    return cmp.call(x, y) === 0;
}

/**
 * 判断当前 Big 的值是否大于 Big y 的值
 * @param x - 第一个 Big 数字实例
 * @param y - 第二个 Big 数字实例或可转换为 Big 的值
 * @returns 如果 x > y 返回 true，否则返回 false
 */
function gt(x, y) {
    const cmp = x.constructor.prototype.cmp;
    return cmp.call(x, y) > 0;
}

/**
 * 判断当前 Big 的值是否大于或等于 Big y 的值
 * @param x - 第一个 Big 数字实例
 * @param y - 第二个 Big 数字实例或可转换为 Big 的值
 * @returns 如果 x >= y 返回 true，否则返回 false
 */
function gte(x, y) {
    const cmp = x.constructor.prototype.cmp;
    return cmp.call(x, y) > -1;
}

/**
 * 判断当前 Big 的值是否小于 Big y 的值
 * @param x - 第一个 Big 数字实例
 * @param y - 第二个 Big 数字实例或可转换为 Big 的值
 * @returns 如果 x < y 返回 true，否则返回 false
 */
function lt(x, y) {
    const cmp = x.constructor.prototype.cmp;
    return cmp.call(x, y) < 0;
}

/**
 * 判断当前 Big 的值是否小于或等于 Big y 的值
 * @param x - 第一个 Big 数字实例
 * @param y - 第二个 Big 数字实例或可转换为 Big 的值
 * @returns 如果 x <= y 返回 true，否则返回 false
 */
function lte(x, y) {
    const cmp = x.constructor.prototype.cmp;
    return cmp.call(x, y) < 1;
}

/**
 * 返回一个新 Big，其值为当前 Big 减去 Big y 的值
 * @param x - 被减数 Big 数字实例
 * @param y - 减数 Big 数字实例或可转换为 Big 的值
 * @returns 新的 Big 实例，值为 x - y
 */
function minus(x, y) {
    let index, length, temp;
    let xLessThanY;
    const Big = x.constructor;
    const xSign = x.s;
    const yInstance = new Big(y);
    let ySign = yInstance.s;
    // 符号不同？
    if (xSign != ySign) {
        yInstance.s = -ySign;
        const plus = x.constructor.prototype.plus;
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
        }
        else if (xCoeff[0]) {
            return new Big(x);
        }
        else {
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
        }
        else {
            yExp = xExp;
            temp = yCoeff;
        }
        temp.reverse();
        for (let zeroCount = exponentDiff; zeroCount--;)
            temp.push(0);
        temp.reverse();
    }
    else {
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
        for (let zeroCount = length; zeroCount--;)
            xCoeff[xLength + zeroCount] = 0;
    }
    // 从 xCoeff 中减去 yCoeff
    for (index = xCoeff.length; index > exponentDiff;) {
        index--;
        if (xCoeff[index] < yCoeff[index]) {
            let borrowIndex = index;
            for (; borrowIndex && !xCoeff[--borrowIndex];)
                xCoeff[borrowIndex] = 9;
            --xCoeff[borrowIndex];
            xCoeff[index] += 10;
        }
        xCoeff[index] -= yCoeff[index];
    }
    // 移除尾随零
    for (index = xCoeff.length; xCoeff[--index] === 0;)
        xCoeff.pop();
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

/**
 * 返回一个新 Big，其值为当前 Big 对 Big y 取模的值
 * @param x - 被除数 Big 数字实例
 * @param y - 除数 Big 数字实例或可转换为 Big 的值
 * @returns 新的 Big 实例，值为 x % y
 */
function mod(x, y) {
    let yGreaterThanX;
    const Big = x.constructor;
    const xSign = x.s;
    const yInstance = new Big(y);
    const ySign = yInstance.s;
    if (!yInstance.c[0]) {
        throw Error(DIV_BY_ZERO);
    }
    const cmp = x.constructor.prototype.cmp;
    x.s = yInstance.s = 1;
    yGreaterThanX = cmp.call(yInstance, x) == 1;
    x.s = xSign;
    yInstance.s = ySign;
    if (yGreaterThanX)
        return new Big(x);
    const savedDP = Big.DP;
    const savedRM = Big.RM;
    Big.DP = Big.RM = 0;
    const div = x.constructor.prototype.div;
    const times = x.constructor.prototype.times;
    const minus = x.constructor.prototype.minus;
    const divResult = div.call(x, yInstance);
    const timesResult = times.call(divResult, yInstance);
    const result = minus.call(x, timesResult);
    Big.DP = savedDP;
    Big.RM = savedRM;
    return result;
}

/**
 * 返回一个新 Big，其值为当前 Big 的负值
 * @param x - Big 数字实例
 * @returns 新的 Big 实例，值为 -x
 */
function neg(x) {
    const result = new x.constructor(x);
    result.s = -x.s;
    return result;
}

/**
 * 返回一个新 Big，其值为当前 Big 加上 Big y 的值
 * @param x - 第一个 Big 数字实例
 * @param y - 第二个 Big 数字实例或可转换为 Big 的值
 * @returns 新的 Big 实例，值为 x + y
 */
function plus(x, y) {
    let exponentDiff, carry, temp;
    const Big = x.constructor;
    const yInstance = new Big(y);
    // 符号不同？
    if (x.s != yInstance.s) {
        yInstance.s = -yInstance.s;
        const minus = x.constructor.prototype.minus;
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
                return new Big(x);
            }
            else {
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
        }
        else {
            exponentDiff = -exponentDiff;
            temp = xCoeff;
        }
        temp.reverse();
        for (let zeroCount = exponentDiff; zeroCount--;)
            temp.push(0);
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
    for (let index = xCoeff.length; xCoeff[--index] === 0;)
        xCoeff.pop();
    yInstance.c = xCoeff;
    yInstance.e = yExp;
    return yInstance;
}

/**
 * 返回一个 Big，其值为当前 Big 的 n 次幂
 * 如果 n 为负数，使用舍入模式 Big.RM 舍入到最多 Big.DP 位小数
 * @param x - Big 数字实例（底数）
 * @param exponent - 指数，整数，-MAX_POWER 到 MAX_POWER（含）
 * @returns 新的 Big 实例，值为 x 的 exponent 次幂
 */
function pow(x, exponent) {
    const BigConstructor = x.constructor;
    const one = new BigConstructor('1');
    let result = one;
    const isNegative = exponent < 0;
    if (exponent !== ~~exponent || exponent < -MAX_POWER || exponent > MAX_POWER) {
        throw Error(INVALID + 'exponent');
    }
    let power = isNegative ? -exponent : exponent;
    let base = x;
    const times = x.constructor.prototype.times;
    const div = x.constructor.prototype.div;
    for (;;) {
        if (power & 1)
            result = times.call(result, base);
        power >>= 1;
        if (!power)
            break;
        base = times.call(base, base);
    }
    return isNegative ? div.call(one, result) : result;
}

/**
 * 返回一个新 Big，其值为当前 Big 舍入到最多 sd 位有效数字
 * 使用舍入模式 rm，如果未指定 rm 则使用 Big.RM
 * @param x - Big 数字实例
 * @param sd - 有效数字：整数，1 到 MAX_DP（含）
 * @param rm - 舍入模式：0 (向下), 1 (四舍五入), 2 (四舍六入五成双) 或 3 (向上)，如果未指定则使用 Big.RM
 * @returns 新的 Big 实例，值为舍入后的结果
 */
function prec(x, sd, rm) {
    if (sd !== ~~sd || sd < 1 || sd > MAX_DP) {
        throw Error(INVALID + 'precision');
    }
    return round(new x.constructor(x), sd, rm);
}

/**
 * 返回一个新 Big，其值为当前 Big 舍入到最多 dp 位小数
 * 使用舍入模式 rm，如果未指定 rm 则使用 Big.RM
 * 如果 dp 为负数，舍入到 10**-dp 的倍数的整数
 * 如果未指定 dp，舍入到 0 位小数
 * @param x - Big 数字实例
 * @param dp - 小数位数：整数，-MAX_DP 到 MAX_DP（含），如果未指定则默认为 0
 * @param rm - 舍入模式：0 (向下), 1 (四舍五入), 2 (四舍六入五成双) 或 3 (向上)，如果未指定则使用 Big.RM
 * @returns 新的 Big 实例，值为舍入后的结果
 */
function roundMethod(x, dp, rm) {
    if (dp === UNDEFINED)
        dp = 0;
    else if (dp !== ~~dp || dp < -MAX_DP || dp > MAX_DP) {
        throw Error(INVALID_DP);
    }
    return round(new x.constructor(x), dp + x.e + 1, rm);
}

/**
 * 返回表示 Big x 值的字符串，使用普通或指数表示法
 * 此函数被 toExponential, toFixed, toJSON, toPrecision, toString 和 valueOf 方法使用
 * @param x - Big 数字实例
 * @param doExponential - 是否使用指数表示法
 * @param isNonzero - 是否为零值，用于决定是否显示负号
 * @returns 格式化后的字符串
 */
function stringify(x, doExponential, isNonzero) {
    let exponent = x.e;
    let string = x.c.join('');
    const length = string.length;
    // 指数表示法？
    if (doExponential) {
        string = string.charAt(0) + (length > 1 ? '.' + string.slice(1) : '') + (exponent < 0 ? 'e' : 'e+') + exponent;
        // 普通表示法
    }
    else if (exponent < 0) {
        for (; ++exponent;)
            string = '0' + string;
        string = '0.' + string;
    }
    else if (exponent > 0) {
        if (++exponent > length) {
            for (exponent -= length; exponent--;)
                string += '0';
        }
        else if (exponent < length) {
            string = string.slice(0, exponent) + '.' + string.slice(exponent);
        }
    }
    else if (length > 1) {
        string = string.charAt(0) + '.' + string.slice(1);
    }
    return x.s < 0 && isNonzero ? '-' + string : string;
}

/**
 * 返回一个新 Big，其值为当前 Big 的平方根，必要时舍入
 * 最多保留 Big.DP 位小数，使用舍入模式 Big.RM
 * @param x - Big 数字实例（必须为非负数）
 * @returns 新的 Big 实例，值为 x 的平方根
 * @throws 如果 x 为负数，抛出错误
 */
function sqrt(x) {
    let result, coeffString, previousResult;
    const Big = x.constructor;
    const xSign = x.s;
    let xExp = x.e;
    const half = new Big('0.5');
    // 零？
    if (!x.c[0])
        return new Big(x);
    // 负数？
    if (xSign < 0) {
        throw Error(NAME + 'No square root');
    }
    // 估算
    let sqrtValue = Math.sqrt(+stringify(x, true, true));
    // Math.sqrt 下溢/上溢？
    // 重新估算：将 x 系数作为整数传递给 Math.sqrt，然后调整结果指数
    if (sqrtValue === 0 || !isFinite(sqrtValue)) {
        coeffString = x.c.join('');
        if (!((coeffString.length + xExp) & 1))
            coeffString += '0';
        sqrtValue = Math.sqrt(+coeffString);
        xExp = ((xExp + 1) / 2 | 0) - ((xExp < 0 || (xExp & 1)) ? 1 : 0);
        if (!isFinite(sqrtValue)) {
            result = new Big('5e' + xExp);
        }
        else {
            const expStr = sqrtValue.toExponential();
            result = new Big(expStr.slice(0, expStr.indexOf('e') + 1) + xExp);
        }
    }
    else {
        result = new Big(sqrtValue + '');
    }
    const precision = result.e + (Big.DP += 4);
    const div = x.constructor.prototype.div;
    const plus = x.constructor.prototype.plus;
    const times = x.constructor.prototype.times;
    // 牛顿-拉夫逊迭代
    do {
        previousResult = result;
        const divResult = div.call(x, previousResult);
        const plusResult = plus.call(previousResult, divResult);
        result = times.call(half, plusResult);
    } while (previousResult.c.slice(0, precision).join('') !== result.c.slice(0, precision).join(''));
    return round(result, (Big.DP -= 4) + result.e + 1, Big.RM);
}

/**
 * 返回一个新 Big，其值为当前 Big 乘以 Big y 的值
 * @param x - 第一个 Big 数字实例
 * @param y - 第二个 Big 数字实例或可转换为 Big 的值
 * @returns 新的 Big 实例，值为 x * y
 */
function times(x, y) {
    let resultCoeff;
    const Big = x.constructor;
    let xCoeff = x.c;
    const yInstance = new Big(y);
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
    for (let index = resultLength; index--;)
        resultCoeff[index] = 0;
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
    if (resultCoeff[0])
        ++yInstance.e;
    else
        resultCoeff.shift();
    // 移除尾随零
    for (let index = resultCoeff.length; !resultCoeff[--index];)
        resultCoeff.pop();
    yInstance.c = resultCoeff;
    return yInstance;
}

/**
 * 返回表示当前 Big 值的字符串，使用指数表示法
 * 舍入到 dp 位固定小数，使用舍入模式 rm，如果未指定 rm 则使用 Big.RM
 * @param x - Big 数字实例
 * @param dp - 小数位数：整数，0 到 MAX_DP（含），如果未指定则不进行舍入
 * @param rm - 舍入模式：0 (向下), 1 (四舍五入), 2 (四舍六入五成双) 或 3 (向上)，如果未指定则使用 Big.RM
 * @returns 指数表示法的字符串
 */
function toExponential(x, dp, rm) {
    const n = x.c[0];
    if (dp !== UNDEFINED) {
        if (dp !== ~~dp || dp < 0 || dp > MAX_DP) {
            throw Error(INVALID_DP);
        }
        const BigConstructor = x.constructor;
        x = round(new BigConstructor(x), ++dp, rm);
        for (; x.c.length < dp;)
            x.c.push(0);
    }
    return stringify(x, true, !!n);
}

/**
 * 返回表示当前 Big 值的字符串，使用普通表示法
 * 舍入到 dp 位固定小数，使用舍入模式 rm，如果未指定 rm 则使用 Big.RM
 *
 * 注意：(-0).toFixed(0) 是 '0'，但 (-0.1).toFixed(0) 是 '-0'
 * (-0).toFixed(1) 是 '0.0'，但 (-0.01).toFixed(1) 是 '-0.0'
 * @param x - Big 数字实例
 * @param dp - 小数位数：整数，0 到 MAX_DP（含），如果未指定则不进行舍入
 * @param rm - 舍入模式：0 (向下), 1 (四舍五入), 2 (四舍六入五成双) 或 3 (向上)，如果未指定则使用 Big.RM
 * @returns 普通表示法的字符串
 */
function toFixed(x, dp, rm) {
    const n = x.c[0];
    if (dp !== UNDEFINED) {
        if (dp !== ~~dp || dp < 0 || dp > MAX_DP) {
            throw Error(INVALID_DP);
        }
        const BigConstructor = x.constructor;
        x = round(new BigConstructor(x), dp + x.e + 1, rm);
        // 如果向上舍入，x.e 可能已更改
        for (dp = dp + x.e + 1; x.c.length < dp;)
            x.c.push(0);
    }
    return stringify(x, false, !!n);
}

/**
 * 返回表示当前 Big 值的字符串
 * 如果当前 Big 的正指数大于或等于 Big.PE，或负指数小于或等于 Big.NE，返回指数表示法
 * 省略负零的符号
 * @param x - Big 数字实例
 * @returns 字符串表示，可能使用指数表示法
 */
function toString(x) {
    const Big = x.constructor;
    return stringify(x, x.e <= Big.NE || x.e >= Big.PE, !!x.c[0]);
}
// toJSON 使用相同实现
const toJSON = toString;

/**
 * 返回当前 Big 作为原始数字的值
 * 如果 Big.strict 为 true，且转换后的数字无法精确表示原值，将抛出错误
 * @param x - Big 数字实例
 * @returns JavaScript 数字
 * @throws 如果 Big.strict 为 true 且转换不精确，抛出错误
 */
function toNumber(x) {
    const n = +stringify(x, true, true);
    if (x.constructor.strict === true) {
        const eq = x.constructor.prototype.eq;
        if (!eq.call(x, n.toString())) {
            throw Error(NAME + 'Imprecise conversion');
        }
    }
    return n;
}

/**
 * 返回表示当前 Big 值的字符串，舍入到 sd 位有效数字
 * 使用舍入模式 rm，如果未指定 rm 则使用 Big.RM
 * 如果 sd 小于表示普通表示法中值的整数部分所需的数字数，使用指数表示法
 * @param x - Big 数字实例
 * @param sd - 有效数字：整数，1 到 MAX_DP（含），如果未指定则不进行舍入
 * @param rm - 舍入模式：0 (向下), 1 (四舍五入), 2 (四舍六入五成双) 或 3 (向上)，如果未指定则使用 Big.RM
 * @returns 字符串表示，可能使用指数表示法
 */
function toPrecision(x, sd, rm) {
    const Big = x.constructor;
    const n = x.c[0];
    if (sd !== UNDEFINED) {
        if (sd !== ~~sd || sd < 1 || sd > MAX_DP) {
            throw Error(INVALID + 'precision');
        }
        x = round(new Big(x), sd, rm);
        for (; x.c.length < sd;)
            x.c.push(0);
    }
    return stringify(x, sd !== undefined && (sd <= x.e || x.e <= Big.NE || x.e >= Big.PE), !!n);
}

/**
 * 返回表示当前 Big 值的字符串
 * 如果当前 Big 的正指数大于或等于 Big.PE，或负指数小于或等于 Big.NE，返回指数表示法
 * 包含负零的符号
 * @param x - Big 数字实例
 * @returns 字符串表示，可能使用指数表示法
 * @throws 如果 Big.strict 为 true，抛出错误（valueOf 在严格模式下被禁用）
 */
function valueOf(x) {
    const Big = x.constructor;
    if (Big.strict === true) {
        throw Error(NAME + 'valueOf disallowed');
    }
    return stringify(x, x.e <= Big.NE || x.e >= Big.PE, true);
}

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
let Big$1 = class Big {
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
    constructor(n) {
        // 复制
        if (n instanceof Big) {
            this.s = n.s;
            this.e = n.e;
            this.c = n.c.slice();
        }
        else {
            if (typeof n !== 'string') {
                if (Big.strict === true && typeof n !== 'bigint') {
                    throw TypeError(INVALID + 'value');
                }
                // 负零？
                n = n === 0 && 1 / n < 0 ? '-0' : String(n);
            }
            parse(this, n);
        }
    }
    // 方法实现
    abs() {
        return abs(this);
    }
    cmp(y) {
        return cmp(this, y);
    }
    div(y) {
        return div(this, y);
    }
    eq(y) {
        return eq(this, y);
    }
    gt(y) {
        return gt(this, y);
    }
    gte(y) {
        return gte(this, y);
    }
    lt(y) {
        return lt(this, y);
    }
    lte(y) {
        return lte(this, y);
    }
    minus(y) {
        return minus(this, y);
    }
    sub(y) {
        return this.minus(y);
    }
    mod(y) {
        return mod(this, y);
    }
    neg() {
        return neg(this);
    }
    plus(y) {
        return plus(this, y);
    }
    add(y) {
        return this.plus(y);
    }
    pow(n) {
        return pow(this, n);
    }
    prec(sd, rm) {
        return prec(this, sd, rm);
    }
    round(dp, rm) {
        return roundMethod(this, dp, rm);
    }
    sqrt() {
        return sqrt(this);
    }
    times(y) {
        return times(this, y);
    }
    mul(y) {
        return this.times(y);
    }
    toExponential(dp, rm) {
        return toExponential(this, dp, rm);
    }
    toFixed(dp, rm) {
        return toFixed(this, dp, rm);
    }
    toJSON() {
        return toJSON(this);
    }
    toString() {
        return toString(this);
    }
    toNumber() {
        return toNumber(this);
    }
    toPrecision(sd, rm) {
        return toPrecision(this, sd, rm);
    }
    valueOf() {
        return valueOf(this);
    }
};
/** 默认小数位数：涉及除法运算结果的最大小数位数 */
Big$1.DP = DP;
/** 默认舍入模式：0 (向下), 1 (四舍五入), 2 (四舍六入五成双) 或 3 (向上) */
Big$1.RM = RM;
/** 负指数阈值：当指数小于等于此值时，toString 返回指数表示法 */
Big$1.NE = NE;
/** 正指数阈值：当指数大于等于此值时，toString 返回指数表示法 */
Big$1.PE = PE;
/** 严格模式：为 true 时，对精度损失会抛出错误 */
Big$1.strict = STRICT;
/** 舍入模式：向下舍入（向零舍入） */
Big$1.roundDown = 0;
/** 舍入模式：四舍五入（向最近邻舍入，等距时向上舍入） */
Big$1.roundHalfUp = 1;
/** 舍入模式：四舍六入五成双（向最近邻舍入，等距时向偶数舍入） */
Big$1.roundHalfEven = 2;
/** 舍入模式：向上舍入（远离零舍入） */
Big$1.roundUp = 3;
/**
 * 创建函数形式的构造函数，支持不使用 new 调用
 * @param n - 数值，可以是数字、字符串、BigInt 或另一个 Big 实例
 * @returns Big 实例
 * @internal
 */
function BigConstructor(n) {
    return new Big$1(n);
}
// 复制静态属性到函数
Object.assign(BigConstructor, {
    DP: Big$1.DP,
    RM: Big$1.RM,
    NE: Big$1.NE,
    PE: Big$1.PE,
    strict: Big$1.strict,
    roundDown: Big$1.roundDown,
    roundHalfUp: Big$1.roundHalfUp,
    roundHalfEven: Big$1.roundHalfEven,
    roundUp: Big$1.roundUp,
    prototype: Big$1.prototype
});
// 类型断言
const BigClass = BigConstructor;

/*
 *  big.js v7.0.1
 *  一个小型、快速、易用的任意精度十进制算术库
 *  Copyright (c) 2025 Michael Mclaughlin
 *  https://github.com/MikeMcl/big.js/LICENCE.md
 */
// 导出 Big
const Big = BigClass;
// 设置默认导出和命名导出
Big.default = Big;
Big.Big = Big;

export { Big as default };
//# sourceMappingURL=big.js.map
