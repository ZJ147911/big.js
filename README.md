# big.js

**A small, fast JavaScript library for arbitrary-precision decimal arithmetic.**

[![npm version](https://img.shields.io/npm/v/big.js.svg)](https://www.npmjs.com/package/big.js)
[![npm downloads](https://img.shields.io/npm/dw/big.js)](https://www.npmjs.com/package/big.js)
[![CI](https://github.com/MikeMcl/big.js/actions/workflows/ci.yml/badge.svg)](https://github.com/MikeMcl/big.js/actions/workflows/ci.yml)

## Features

- Simple API with TypeScript support
- Faster, smaller and easier-to-use than JavaScript versions of Java's BigDecimal
- Only 6 KB minified
- Written in TypeScript with full type definitions
- Replicates the `toExponential`, `toFixed` and `toPrecision` methods of JavaScript Numbers
- Stores values in an accessible decimal floating point format
- Comprehensive [documentation](http://mikemcl.github.io/big.js/) and test set
- No runtime dependencies
- Supports ES Modules (ESM) and UMD formats
- Method chaining support for mathematical operations

The little sister to [bignumber.js](https://github.com/MikeMcl/bignumber.js/) and [decimal.js](https://github.com/MikeMcl/decimal.js/). See [here](https://github.com/MikeMcl/big.js/wiki) for some notes on the difference between them.

## Install

The library is built from TypeScript source and provides two output formats:
- **big.js** - ES Module (ESM) format
- **big.min.js** - UMD format (for browsers)

### Browsers

**UMD format (全局变量):**

```html
<script src='path/to/big.min.js'></script>
<script>
  const x = new Big(123.456);
</script>
```

**ES Module:**

```html
<script type='module'>
import Big from './path/to/big.js';
const x = new Big(123.456);
</script>
```

**从 CDN 获取:**

```html
<!-- UMD 格式 -->
<script src='https://cdn.jsdelivr.net/npm/big.js@7.0.1/big.min.js'></script>

<!-- ES Module -->
<script type='module'>
import Big from 'https://cdn.jsdelivr.net/npm/big.js@7.0.1/big.js';
</script>
```

### [Node.js](http://nodejs.org)

```bash
$ npm install big.js
```

**ES Module (推荐):**

```javascript
import Big from 'big.js';
const x = new Big(123.456);
```

**CommonJS (如果支持):**

```javascript
const Big = require('big.js');
const x = new Big(123.456);
```

### [Deno](https://deno.land/)

```javascript
import Big from 'https://raw.githubusercontent.com/mikemcl/big.js/v7.0.1/big.js';
import Big from 'https://unpkg.com/big.js@latest/big.js';
```

### TypeScript

项目本身使用 TypeScript 编写，包含完整的类型定义，无需额外安装类型包：

```typescript
import Big from 'big.js';

const x: Big = new Big(123.456);
const result: Big = x.plus(789);
```

## Use

*在下面的代码示例中，省略了分号和 `toString` 调用。*

### 基本使用

库导出一个 `Big` 类（class），使用 `new` 关键字创建实例。

Big 数字可以从原始数字、字符串、BigInt 或其他 Big 实例创建：

```javascript
// 使用 new 创建实例
const x = new Big(123.4567);
const y = new Big('123456.7e-3');
const z = new Big(x);  // 复制

x.eq(y) && x.eq(z) && y.eq(z);  // true
```

**注意**: 虽然也支持不使用 `new` 调用（`Big(123)`），但推荐使用 `new Big(123)` 以保持代码一致性。

### 严格模式

在严格模式下，不允许从原始数字创建 Big 实例：

```javascript
Big.strict = true;
const x = new Big(1);  // TypeError: [big.js] Invalid number
const y = new Big('1.0000000000000001');
y.toNumber();  // Error: [big.js] Imprecise conversion
```

### 不可变性

Big 数字是不可变的，方法不会修改原实例，而是返回新实例：

```javascript
0.3 - 0.1;  // 0.19999999999999998 (JavaScript 浮点数精度问题)
const x = new Big(0.3);
x.minus(0.1);  // "0.2" (新实例)
x;  // "0.3" (原实例未改变)
```

### 链式调用

**支持链式调用的方法**（返回 `BigInstance`）：

数学运算方法都可以链式调用：
- `abs()` - 绝对值
- `div()` - 除法
- `minus()` / `sub()` - 减法
- `mod()` - 取模
- `neg()` - 取负
- `plus()` / `add()` - 加法
- `pow()` - 幂运算
- `prec()` - 精度控制
- `round()` - 舍入
- `sqrt()` - 平方根
- `times()` / `mul()` - 乘法

```javascript
const x = new Big(10);
const y = new Big(3);
const z = new Big(2);

// 链式调用示例
const result = x
  .div(y)           // 10 / 3
  .plus(z)          // + 2
  .times(9)         // * 9
  .minus('1.234')   // - 1.234
  .round(2);        // 舍入到 2 位小数

// 复杂链式调用
const complex = x
  .sqrt()           // 平方根
  .div(y)           // 除以 y
  .pow(3)           // 3 次幂
  .gt(y.mod(z));    // 比较（gt 返回 boolean，不能继续链式）
```

**不支持链式调用的方法**（返回其他类型）：
- `cmp()` - 返回 `number` (-1, 0, 1)
- `eq()`, `gt()`, `gte()`, `lt()`, `lte()` - 返回 `boolean`
- `toExponential()`, `toFixed()`, `toPrecision()`, `toString()`, `toJSON()`, `valueOf()` - 返回 `string`
- `toNumber()` - 返回 `number`

### 格式化方法

与 JavaScript 的 Number 类型类似，提供了 `toExponential`、`toFixed` 和 `toPrecision` 方法：

```javascript
const x = new Big(255.5);
x.toExponential(5);  // "2.55500e+2"
x.toFixed(5);        // "255.50000"
x.toPrecision(5);    // "255.50"
```

### 精度和舍入

算术方法通常返回精确结果，但 `div`、`sqrt` 和 `pow`（负指数）涉及除法，需要舍入。

这些方法的精度和舍入模式由 `Big` 类的静态属性 `DP` 和 `RM` 决定：

```javascript
Big.DP = 10;  // 默认小数位数
Big.RM = Big.roundHalfUp;  // 默认舍入模式：四舍五入

const x = new Big(2);
const y = new Big(3);
const z = x.div(y);              // "0.6666666667"
z.sqrt();                         // "0.8164965809"
z.pow(-3);                        // "3.3749999995"
z.times(z);                       // "0.44444444448888888889"
z.times(z).round(10);             // "0.4444444445"
```

**舍入模式**：
- `Big.roundDown` (0) - 向零舍入（截断）
- `Big.roundHalfUp` (1) - 四舍五入（默认）
- `Big.roundHalfEven` (2) - 四舍六入五成双
- `Big.roundUp` (3) - 向上舍入

### 内部表示

Big 数字以十进制浮点数格式存储，包含系数、指数和符号：

```javascript
const x = new Big(-123.456);
x.c;  // [1,2,3,4,5,6]  - 系数（有效数字）
x.e;  // 2              - 指数
x.s;  // -1             - 符号（-1 表示负数，1 表示正数）
```

### TypeScript 使用示例

```typescript
import Big from 'big.js';

// 类型推断
const x = new Big(123.456);
const y: Big = new Big('789');

// 链式调用
const result = x
  .plus(y)
  .times(2)
  .div(3)
  .round(2);

// 类型安全
const sum: Big = x.plus(y);  // ✅ 正确
// const sum: string = x.plus(y);  // ❌ 类型错误

// 比较方法返回 boolean
const isEqual: boolean = x.eq(y);
const comparison: number = x.cmp(y);  // -1, 0, 或 1
```

### 高级用法

可以创建多个 Big 类实例，每个实例可以有独立的配置（通过修改静态属性）。

更多信息请参阅 [API 文档](http://mikemcl.github.io/big.js/)。

## Build

项目使用 TypeScript 编写，通过 Rollup 打包为 ESM 和 UMD 格式。

### 开发

```bash
# 安装依赖
$ npm install

# 类型检查
$ npm run type-check

# 构建
$ npm run build
```

构建后会生成：
- `big.js` - ES Module 格式（ESM）
- `big.min.js` - UMD 格式（用于浏览器）

### 源码结构

```
src/
├── Big.ts          # Big 类定义
├── types.ts        # TypeScript 类型定义
├── constants.ts    # 常量定义
├── parse.ts        # 解析函数
├── round.ts        # 舍入函数
├── stringify.ts    # 字符串化函数
├── index.ts        # 入口文件
└── methods/        # 方法实现
    ├── abs.ts
    ├── add.ts
    ├── cmp.ts
    └── ...
```

## Test

The *test* directory contains the test scripts for each Big number method.

The tests can be run with Node.js or a browser.

Run all the tests:

```bash
$ npm test
```

Test a single method:

```bash
$ node test/toFixed
```

For the browser, see *runner.html* and *test.html* in the *test/browser* directory.

*big-vs-number.html* is a old application that enables some of the methods of big.js to be compared with those of JavaScript's Number type.

## TypeScript

项目本身使用 TypeScript 编写，包含完整的类型定义，**无需安装额外的类型包**。

### 类型定义

所有类型定义都在 `src/types.ts` 中：
- `BigInstance` - Big 实例接口
- `BigConstructor` - Big 构造函数接口

### IDE 支持

项目使用 JSDoc 注释，在支持 TypeScript 的 IDE（如 VS Code）中提供：
- 智能提示和自动补全
- 参数和返回值说明
- 类型检查和错误提示

### 类型示例

```typescript
import Big from 'big.js';

// 类型推断
const x = new Big(123);  // 类型: Big

// 显式类型注解
const y: Big = new Big('456');

// 方法返回类型
const sum: Big = x.plus(y);
const isEqual: boolean = x.eq(y);
const comparison: number = x.cmp(y);
const str: string = x.toString();
const num: number = x.toNumber();
```

## Licence

[MIT](LICENCE.md)

## Contributors

<a href="graphs/contributors"><img src="https://opencollective.com/bigjs/contributors.svg?width=890&button=false" /></a>

## Financial supporters

Thank you to all who have supported this project via [Open Collective](https://opencollective.com/bigjs), particularly [Coinbase](https://www.coinbase.com/).

<img src="https://opencollective.com/bigjs/sponsor/0/avatar.svg">
