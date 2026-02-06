if (typeof test === 'undefined') {
  try {
    require('../test.cjs');
  } catch (e) {
    require('../test');
  }
}

test('所有方法综合测试 (all methods)', function () {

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

  // abs 方法
  t('abs: 正数', function () {
    return new Big(123).abs().toString();
  }, '123');

  t('abs: 负数', function () {
    return new Big(-123).abs().toString();
  }, '123');

  // add 别名
  t('add: 加法别名', function () {
    return new Big(10).add(5).toString();
  }, '15');

  // cmp 方法
  t('cmp: 大于', function () {
    return new Big(10).cmp(5);
  }, 1);

  t('cmp: 小于', function () {
    return new Big(5).cmp(10);
  }, -1);

  t('cmp: 等于', function () {
    return new Big(10).cmp(10);
  }, 0);

  // eq 方法
  t('eq: 相等', function () {
    return new Big(10).eq(10);
  }, true);

  t('eq: 不相等', function () {
    return new Big(10).eq(5);
  }, false);

  // gt 方法
  t('gt: 大于', function () {
    return new Big(10).gt(5);
  }, true);

  t('gt: 不大于', function () {
    return new Big(5).gt(10);
  }, false);

  // gte 方法
  t('gte: 大于等于', function () {
    return new Big(10).gte(10);
  }, true);

  t('gte: 大于等于（大于）', function () {
    return new Big(10).gte(5);
  }, true);

  // lt 方法
  t('lt: 小于', function () {
    return new Big(5).lt(10);
  }, true);

  t('lt: 不小于', function () {
    return new Big(10).lt(5);
  }, false);

  // lte 方法
  t('lte: 小于等于', function () {
    return new Big(10).lte(10);
  }, true);

  t('lte: 小于等于（小于）', function () {
    return new Big(5).lte(10);
  }, true);

  // mul 别名
  t('mul: 乘法别名', function () {
    return new Big(10).mul(5).toString();
  }, '50');

  // sub 别名
  t('sub: 减法别名', function () {
    return new Big(10).sub(5).toString();
  }, '5');

  // toJSON 方法
  t('toJSON: JSON 序列化', function () {
    const x = new Big(123.456);
    return x.toJSON();
  }, '123.456');

  t('toJSON: 与 toString 相同', function () {
    const x = new Big(123.456);
    return x.toJSON() === x.toString();
  }, true);

  // valueOf 方法
  t('valueOf: 负零', function () {
    const x = new Big(-0);
    return x.valueOf();
  }, '-0');

  t('valueOf: 正零', function () {
    const x = new Big(0);
    return x.valueOf();
  }, '0');

  // 严格模式下的 valueOf
  const strictBackup = Big.strict;
  Big.strict = true;

  test.isException(function () {
    new Big(0).valueOf();
  }, '严格模式下 valueOf 抛出错误');

  Big.strict = strictBackup;

  // 类型检查
  test.isTrue(new Big(-10).abs() instanceof Big, '方法返回类型：abs 返回 Big');
  test.isTrue(typeof new Big(10).cmp(5) === 'number', '方法返回类型：cmp 返回 number');
  test.isTrue(typeof new Big(10).eq(10) === 'boolean', '方法返回类型：eq 返回 boolean');
  test.isTrue(typeof new Big(10).toString() === 'string', '方法返回类型：toString 返回 string');
  test.isTrue(typeof new Big(10).toNumber() === 'number', '方法返回类型：toNumber 返回 number');

});
