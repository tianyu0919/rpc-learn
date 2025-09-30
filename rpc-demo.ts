// RPC调用演示 - 对比RPC和HTTP API的区别
import * as http from 'http';

// 类型定义
interface RPCRequest {
  jsonrpc: string;
  method: string;
  params: number[];
  id: number;
}

interface RPCResponse {
  jsonrpc: string;
  result?: number | string | string[];
  error?: {
    code: number;
    message: string;
  };
  id: number;
}

// RPC客户端类
class RPCClient {
  private host: string;
  private port: number;

  constructor(host: string = 'localhost', port: number = 3001) {
    this.host = host;
    this.port = port;
  }

  async call<T = number | string | string[]>(
    method: string,
    params: number[] = [],
    id: number = 1
  ): Promise<T> {
    const postData: string = JSON.stringify({
      jsonrpc: '2.0',
      method: method,
      params: params,
      id: id
    } as RPCRequest);

    const options: http.RequestOptions = {
      hostname: this.host,
      port: this.port,
      path: '/rpc',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    return new Promise<T>((resolve, reject) => {
      const req = http.request(options, (res: http.IncomingMessage) => {
        let data: string = '';

        res.on('data', (chunk: Buffer) => {
          data += chunk;
        });

        res.on('end', () => {
          try {
            const response: RPCResponse = JSON.parse(data);
            if (response.error) {
              reject(new Error(response.error.message));
            } else if (response.result !== undefined) {
              resolve(response.result as T);
            } else {
              reject(new Error('响应中没有结果字段'));
            }
          } catch (error) {
            reject(new Error(`解析响应失败: ${(error as Error).message}`));
          }
        });
      });

      req.on('error', (error: Error) => {
        reject(new Error(`请求失败: ${error.message}`));
      });

      req.write(postData);
      req.end();
    });
  }

  async add(a: number, b: number): Promise<number> {
    return this.call<number>('add', [a, b]);
  }

  async getMethods(): Promise<string[]> {
    return this.call<string[]>('getMethods');
  }
}

async function demonstrateRPC(): Promise<void> {
  console.log('🚀 RPC演示开始...\n');

  const client = new RPCClient();

  try {
    // 获取可用方法
    console.log('📋 获取可用RPC方法:');
    const methods: string[] = await client.getMethods();
    console.log(methods.join(', '));
    console.log();

    // RPC调用示例
    console.log('🧮 RPC调用示例:');
    console.log('客户端代码: await client.add(15, 27)');
    const result: number = await client.add(15, 27);
    console.log(`服务器响应: ${result}`);
    console.log();

    // 显示实际的HTTP请求内容
    console.log('🔍 实际的HTTP请求内容:');
    console.log('POST /rpc');
    console.log('Content-Type: application/json');
    console.log('Body:');
    console.log(JSON.stringify({
      jsonrpc: '2.0',
      method: 'add',
      params: [15, 27],
      id: 1
    }, null, 2));
    console.log();

    // 显示服务器处理逻辑
    console.log('⚙️ 服务器处理逻辑:');
    console.log('1. 接收HTTP请求');
    console.log('2. 解析JSON-RPC请求');
    console.log('3. 查找名为"add"的方法');
    console.log('4. 调用本地add函数: add(15, 27)');
    console.log('5. 返回JSON-RPC响应');
    console.log();

    console.log('✨ RPC的核心特点:');
    console.log('• 方法调用风格: client.add(15, 27)');
    console.log('• 位置透明: 就像调用本地方法');
    console.log('• 协议无关: 底层可以用HTTP/TCP/WebSocket等');
    console.log('• 类型安全: 严格的参数和返回值定义');

  } catch (error) {
    console.error('❌ RPC调用失败:', (error as Error).message);
  }
}

// 对比传统HTTP API
function demonstrateHTTP_API(): void {
  console.log('\n🔄 对比传统HTTP API:');
  console.log();
  console.log('传统REST API调用:');
  console.log('POST /api/math/add');
  console.log('Body: { "a": 15, "b": 27 }');
  console.log();
  console.log('客户端代码:');
  console.log(`
const response = await fetch('/api/math/add', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ a: 15, b: 27 })
});
const result = await response.json();
`);
  console.log();
  console.log('❌ 缺点:');
  console.log('• 需要知道具体的URL路径');
  console.log('• 参数格式不统一');
  console.log('• 强耦合于HTTP资源模型');
}

// 运行演示
if (require.main === module) {
  demonstrateHTTP_API();
  console.log('\n' + '='.repeat(50));
  demonstrateRPC().catch(console.error);
}

// 导出供其他模块使用
export { RPCClient, demonstrateRPC };
