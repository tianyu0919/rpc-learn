# Node.js RPC接口示例项目（TypeScript版本）

本项目展示了如何使用Node.js、TypeScript和Koa框架实现一个简单的RPC（远程过程调用）接口，并详细解释了RPC接口与HTTP接口的区别。

## 项目结构

```
nodeTest/
├── src/                    # TypeScript源代码目录
│   ├── server.ts          # RPC服务器主文件
│   ├── client.ts          # RPC客户端示例
│   └── test-rpc.ts        # 测试文件
├── rpc-demo.ts            # RPC演示脚本（TypeScript）
├── dist/                  # 编译后的JavaScript代码
│   ├── server.js          # 编译后的服务器文件
│   ├── client.js          # 编译后的客户端文件
│   └── test-rpc.js        # 编译后的测试文件
├── tsconfig.json          # TypeScript配置
├── demo.sh                # 项目演示脚本
├── start-and-test.sh      # 一键测试脚本
├── package.json           # 项目配置
└── README.md              # 项目说明
```

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 启动服务器（直接运行TypeScript）

```bash
npm start
```

服务器将在端口3001启动，你会看到如下输出：

```
🚀 RPC服务器已启动在端口 3001
📋 健康检查: http://localhost:3001/health
📋 服务信息: http://localhost:3001/info
📋 RPC接口: http://localhost:3001/rpc

可用RPC方法:
  - add
  - subtract
  - multiply
  - divide
  - power
  - getMethods
```

### 3. 测试RPC调用

运行完整测试套件（直接运行TypeScript）：

```bash
npm test
```

或者运行一键测试脚本：

```bash
./start-and-test.sh
```

### 4. 开发模式

如果你想在开发时自动重新加载和重启服务器：

```bash
npm run dev
```

### 5. 开发时测试

如果你想在开发时自动重新加载和运行测试：

```bash
npm run test:dev
```

### 6. 生产部署（预编译）

如果你需要预先编译成JavaScript再部署：

```bash
npm run build
npm run start:prod
```

### 7. 项目演示

运行演示脚本查看所有功能（包括RPC概念演示）：

```bash
./demo.sh
```

演示脚本将展示：
- TypeScript项目的基本功能
- RPC与HTTP API的对比
- 实际的JSON-RPC请求和响应格式

你将看到各种RPC调用的测试结果。

## TypeScript特性

本项目充分利用了TypeScript的类型系统来增强代码质量和开发体验，并且支持直接运行TypeScript文件，无需预先编译：

### 🚀 直接运行TypeScript的优势

- **即时开发**：无需编译步骤，直接运行`.ts`文件
- **快速反馈**：修改代码后立即看到效果
- **热重载**：开发模式下自动重新加载
- **类型安全**：编译时类型检查，运行时类型保护

### 类型安全特性

- **接口定义**：为RPC请求和响应定义了严格的接口
- **函数签名**：所有方法都有明确的类型签名
- **泛型支持**：客户端的`call`方法支持泛型类型推断

### 类型定义示例

```typescript
// RPC请求接口
interface RPCRequest {
  jsonrpc: string;
  method: string;
  params?: number[];
  id?: number;
}

// RPC客户端类
class RPCClient {
  async call<T>(method: string, params: number[] = []): Promise<T> {
    // 实现...
  }

  async add(a: number, b: number): Promise<number> {
    return this.call<number>('add', [a, b]);
  }
}
```

### 优势总览

- **编译时检查**：捕获潜在的类型错误
- **更好的IDE支持**：智能提示和自动补全
- **自文档化**：代码更易理解和维护
- **重构安全**：类型系统帮助确保重构的正确性
- **即时运行**：无需构建步骤，直接运行TypeScript

### 使用场景

| 场景 | 推荐方式 | 说明 |
|------|----------|------|
| **日常开发** | `npm run dev` | 热重载，直接运行TypeScript |
| **快速测试** | `npm test` | 直接运行TypeScript测试 |
| **生产部署** | `npm run start:prod` | 预编译为JavaScript后运行 |
| **CI/CD** | `npm run build` | 生成优化后的JavaScript产物 |

## RPC接口详解

### 什么是RPC接口？

RPC（Remote Procedure Call，远程过程调用）是一种协议，允许程序调用另一个地址空间（通常是另一台机器上）的过程或函数，而不用显式编码这个调用的细节。

**核心特点**：
- **方法调用风格**：`client.add(15, 27)` 而不是 `POST /api/math/add`
- **位置透明**：调用远程方法就像调用本地方法一样
- **协议无关**：底层可以使用HTTP、TCP、WebSocket等多种传输协议
- **类型安全**：严格的参数和返回值定义

### 本项目的RPC实现

本项目实现了一个**JSON-RPC 2.0 over HTTP**系统：

```typescript
// 服务端：定义可调用的方法
const rpcMethods = {
  add: (a: number, b: number) => a + b,
  subtract: (a: number, b: number) => a - b,
  // ...
};

// 客户端：调用远程方法
const result = await client.add(15, 27);
```

### RPC请求/响应格式

**请求格式**：
```json
{
  "jsonrpc": "2.0",
  "method": "add",
  "params": [15, 27],
  "id": 1
}
```

**成功响应**：
```json
{
  "jsonrpc": "2.0",
  "result": 42,
  "id": 1
}
```

**错误响应**：
```json
{
  "jsonrpc": "2.0",
  "error": {
    "code": -32601,
    "message": "方法 'add' 不存在"
  },
  "id": 1
}
```

## HTTP接口 vs RPC接口

### 对比分析

| 方面 | HTTP接口 (REST) | RPC接口 (JSON-RPC) |
|------|----------------|-------------------|
| **设计哲学** | 资源导向 | 方法导向 |
| **调用风格** | `POST /api/math/add` | `client.add(15, 27)` |
| **耦合程度** | 紧耦合（依赖URL结构） | 松耦合（只需方法签名） |
| **参数传递** | HTTP Body或Query参数 | 标准化的params数组 |
| **错误处理** | HTTP状态码 | JSON-RPC错误对象 |

### 实际对比演示

**传统REST API**：
```bash
# 请求
POST /api/math/add
Content-Type: application/json

{"a": 15, "b": 27}

# 响应
HTTP 200 OK
Content-Type: application/json

{"result": 42}
```

**RPC调用**：
```bash
# 请求
POST /rpc
Content-Type: application/json

{
  "jsonrpc": "2.0",
  "method": "add",
  "params": [15, 27],
  "id": 1
}

# 响应
HTTP 200 OK
Content-Type: application/json

{
  "jsonrpc": "2.0",
  "result": 42,
  "id": 1
}
```

### 客户端调用对比

**REST风格**：
```javascript
const response = await fetch('/api/math/add', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ a: 15, b: 27 })
});
const result = await response.json();
```

**RPC风格**：
```javascript
const client = new RPCClient();
const result = await client.add(15, 27);
```

### 适用场景

**选择REST API的场景**：
- 公开的Web API
- 需要良好缓存支持的场景
- 客户端多样化（浏览器、移动端等）
- 简单的CRUD操作

**选择RPC接口的场景**：
- 内部微服务通信
- 高性能要求的应用
- 复杂业务逻辑的系统
- 需要类型安全的场景
- 频繁的小操作调用

### 技术选型建议

| 需求 | 推荐选择 | 理由 |
|------|----------|------|
| **公开API** | REST | 标准化、易理解、缓存友好 |
| **内部服务** | RPC | 高性能、类型安全、松耦合 |
| **微服务** | RPC | 方法导向，更适合服务间调用 |
| **移动端** | REST | 简单直接，调试方便 |
| **高并发** | RPC | 更高效的序列化协议 |

## 项目示例说明

本项目中的数学运算服务是一个典型的**JSON-RPC over HTTP**示例：

### RPC调用方式
```typescript
// TypeScript客户端调用
const client = new RPCClient();
const result = await client.add(15, 27);
const methods = await client.getMethods();
```

### 底层HTTP请求
虽然客户端调用看起来像本地方法，但底层实际上是通过HTTP发送JSON-RPC请求：

```bash
POST /rpc
Content-Type: application/json

{
  "jsonrpc": "2.0",
  "method": "add",
  "params": [15, 27],
  "id": 1
}
```

### 为什么这是RPC而不是HTTP API？

1. **方法调用风格**：`client.add(15, 27)` 而不是 `POST /api/math/add`
2. **标准化协议**：使用JSON-RPC 2.0协议规范
3. **位置透明**：客户端不需要知道具体的URL结构
4. **类型安全**：严格的参数和返回值定义

### 与传统HTTP API的对比

| 特性 | 本项目（RPC） | 传统HTTP API |
|------|-------------|-------------|
| **调用方式** | `client.add(15, 27)` | `fetch('/api/math/add', {...})` |
| **协议** | JSON-RPC 2.0 | 自定义HTTP API |
| **耦合度** | 松耦合 | 紧耦合 |
| **类型安全** | 强类型 | 弱类型 |
| **学习成本** | 中等 | 低 |

## 扩展建议

1. **协议扩展**：可以考虑使用gRPC、Thrift等更成熟的RPC框架
2. **服务注册发现**：添加服务注册中心以支持多实例部署
3. **负载均衡**：实现负载均衡和故障转移机制
4. **安全性**：添加身份验证和授权机制
5. **监控**：集成监控和日志系统

## 总结

RPC接口和HTTP接口各有优势，选择哪种取决于具体的使用场景。对于内部服务间通信和高性能要求，RPC通常是更好的选择；对于公开API和需要良好生态支持的场景，HTTP接口更合适。

本项目提供了一个简单易懂的RPC实现示例，帮助你理解两种接口风格的核心区别和实现方式。
