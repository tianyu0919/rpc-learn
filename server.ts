import Koa from 'koa';
import Router from 'koa-router';
import bodyParser from 'koa-bodyparser';

// 类型定义
interface RPCMethod {
  (...args: number[]): number | string | string[];
}

interface RPCMethods {
  add: RPCMethod;
  subtract: RPCMethod;
  multiply: RPCMethod;
  divide: RPCMethod;
  power: RPCMethod;
  getMethods: RPCMethod;
}

interface RPCRequest {
  jsonrpc: string;
  method: string;
  params?: number[];
  id?: number;
}

interface RPCResponse {
  jsonrpc: string;
  result?: number | string | string[];
  error?: {
    code: number;
    message: string;
  };
  id?: number;
}

interface RPCError {
  code: number;
  message: string;
}

// 创建Koa应用实例
const app = new Koa();
const router = new Router();

// RPC方法定义 - 数学运算服务
const rpcMethods: RPCMethods = {
  // 加法运算
  add: (a: number, b: number): number => {
    console.log(`执行加法运算: ${a} + ${b}`);
    return a + b;
  },

  // 减法运算
  subtract: (a: number, b: number): number => {
    console.log(`执行减法运算: ${a} - ${b}`);
    return a - b;
  },

  // 乘法运算
  multiply: (a: number, b: number): number => {
    console.log(`执行乘法运算: ${a} * ${b}`);
    return a * b;
  },

  // 除法运算
  divide: (a: number, b: number): number => {
    if (b === 0) {
      throw new Error('除数不能为0');
    }
    console.log(`执行除法运算: ${a} / ${b}`);
    return a / b;
  },

  // 幂运算
  power: (base: number, exponent: number): number => {
    console.log(`执行幂运算: ${base}^${exponent}`);
    return Math.pow(base, exponent);
  },

  // 获取所有可用方法
  getMethods: (): string[] => {
    console.log('获取所有可用RPC方法');
    return Object.keys(rpcMethods);
  }
};

// RPC路由处理函数
router.post('/rpc', async (ctx: Koa.Context): Promise<void> => {
  const requestBody: RPCRequest = ctx.request.body as RPCRequest;
  const { method, params, id } = requestBody;

  console.log(`收到RPC请求: method=${method}, params=${JSON.stringify(params)}, id=${id}`);

  try {
    // 验证方法是否存在
    if (!rpcMethods[method as keyof RPCMethods]) {
      ctx.status = 404;
      const errorResponse: RPCResponse = {
        jsonrpc: '2.0',
        error: {
          code: -32601,
          message: `方法 '${method}' 不存在`
        },
        id: id
      };
      ctx.body = errorResponse;
      return;
    }

    // 验证参数
    if (!Array.isArray(params)) {
      ctx.status = 400;
      const errorResponse: RPCResponse = {
        jsonrpc: '2.0',
        error: {
          code: -32602,
          message: '无效的参数格式，应为数组'
        },
        id: id
      };
      ctx.body = errorResponse;
      return;
    }

    // 执行RPC方法
    const rpcMethod = rpcMethods[method as keyof RPCMethods];
    const result = await rpcMethod(...params);

    // 返回成功响应
    const successResponse: RPCResponse = {
      jsonrpc: '2.0',
      result: result,
      id: id
    };
    ctx.body = successResponse;

  } catch (error) {
    console.error('RPC方法执行出错:', error);
    ctx.status = 500;
    const errorResponse: RPCResponse = {
      jsonrpc: '2.0',
      error: {
        code: -32603,
        message: (error as Error).message || '内部错误'
      },
      id: id
    };
    ctx.body = errorResponse;
  }
});

// 健康检查路由
router.get('/health', async (ctx: Koa.Context): Promise<void> => {
  ctx.body = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'Node.js RPC Server',
    version: '1.0.0'
  };
});

// 获取服务信息
router.get('/info', async (ctx: Koa.Context): Promise<void> => {
  ctx.body = {
    name: '数学运算RPC服务',
    description: '提供基础数学运算的远程过程调用服务',
    version: '1.0.0',
    availableMethods: Object.keys(rpcMethods),
    protocol: 'JSON-RPC 2.0 over HTTP'
  };
});

// 使用中间件
app.use(bodyParser());
app.use(router.routes());
app.use(router.allowedMethods());

// 启动服务器
const PORT: number = parseInt(process.env.PORT || '3001');
app.listen(PORT, (): void => {
  console.log(`🚀 RPC服务器已启动在端口 ${PORT}`);
  console.log(`📋 健康检查: http://localhost:${PORT}/health`);
  console.log(`📋 服务信息: http://localhost:${PORT}/info`);
  console.log(`📋 RPC接口: http://localhost:${PORT}/rpc`);
  console.log('\n可用RPC方法:');
  Object.keys(rpcMethods).forEach((method: string): void => {
    console.log(`  - ${method}`);
  });
});

// 优雅关闭
process.on('SIGTERM', (): void => {
  console.log('接收到SIGTERM信号，正在关闭服务器...');
  process.exit(0);
});

process.on('SIGINT', (): void => {
  console.log('接收到SIGINT信号，正在关闭服务器...');
  process.exit(0);
});

// 导出应用实例
export default app;
