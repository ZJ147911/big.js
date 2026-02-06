if (typeof test === 'undefined') {
  try {
    require('../test.cjs');
  } catch (e) {
    require('../test');
  }
}

test('构造函数 (constructor)', function () {

  function t(description, func, expected) {
    try {
      const result = func();
      const resultStr = typeof result === 'string' ? result : String(result);
      const expectedStr = String(expected);
      test.areEqual(expectedStr, resultStr);
    } catch (e) {
      test.write('\n  测试失败: ' + description);
      test.write('\n  错误: ' + e.message);
      ++test.count;
    }
  }

  // 从数字创建
  t('从数字创建', function () {
    return new Big(123).toString();
  }, '123');

  t('从负数创建', function () {
    return new Big(-123).toString();
  }, '-123');

  t('从零创建', function () {
    return new Big(0).toString();
  }, '0');

  test.isNegativeZero(new Big(-0));

  // 从字符串创建
  t('从字符串创建', function () {
    return new Big('123.456').toString();
  }, '123.456');

  t('从指数字符串创建', function () {
    return new Big('1.23e+2').toString();
  }, '123');

  t('从负指数字符串创建', function () {
    return new Big('1.23e-2').toString();
  }, '0.0123');

  // 从 BigInt 创建
  if (typeof BigInt !== 'undefined') {
    t('从 BigInt 创建', function () {
      return new Big(BigInt(123)).toString();
    }, '123');
  }

  // 从 Big 实例复制
  t('从 Big 实例复制', function () {
    const x = new Big(123.456);
    const y = new Big(x);
    return y.toString();
  }, '123.456');

  t('复制后修改不影响原实例', function () {
    const x = new Big(123);
    const y = new Big(x);
    y.plus(1);
    return x.toString();
  }, '123');

  // 不使用 new 调用
  t('不使用 new 调用', function () {
    return Big(123).toString();
  }, '123');

  // 边界情况
  t('非常大的数字', function () {
    return new Big('1e+100').toString();
  }, '1e+100');

  t('非常小的数字', function () {
    return new Big('1e-100').toString();
  }, '1e-100');

  // 错误情况
  test.isException(function () {
    new Big('invalid');
  }, '无效字符串');

  test.isException(function () {
    new Big('NaN');
  }, 'NaN 字符串');

  test.isException(function () {
    new Big('Infinity');
  }, 'Infinity 字符串');

  // 严格模式
  const strictBackup = Big.strict;
  Big.strict = true;

  test.isException(function () {
    new Big(123);
  }, '严格模式下不允许数字');

  if (typeof BigInt !== 'undefined') {
    t('严格模式下允许 BigInt', function () {
      return new Big(BigInt(123)).toString();
    }, '123');
  }

  t('严格模式下允许字符串', function () {
    return new Big('123').toString();
  }, '123');

  Big.strict = strictBackup;

  // 验证内部属性
  test.isTrue(Array.isArray(new Big(123).c) && new Big(123).c.length > 0, '验证内部属性：系数');
  test.isTrue(typeof new Big(123).e === 'number', '验证内部属性：指数');
  test.isTrue(new Big(-123).s === -1, '验证内部属性：符号');
  test.isTrue(new Big(123).s === 1, '验证内部属性：正数符号');

});
