// RPC客户端示例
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

/**
 * RPC客户端类，用于调用远程RPC方法
 */
class RPCClient {
  private host: string;
  private port: number;
  private baseURL: string;

  constructor(host: string = 'localhost', port: number = 3001) {
    this.host = host;
    this.port = port;
    this.baseURL = `http://${host}:${port}`;
  }

  /**
   * 发送RPC请求
   * @param method - 要调用的方法名
   * @param params - 方法参数数组
   * @param id - 请求ID（可选）
   * @returns 返回Promise对象，resolve时返回结果
   */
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

  /**
   * 加法运算
   * @param a - 被加数
   * @param b - 加数
   * @returns 加法结果
   */
  async add(a: number, b: number): Promise<number> {
    return this.call<number>('add', [a, b]);
  }

  /**
   * 减法运算
   * @param a - 被减数
   * @param b - 减数
   * @returns 减法结果
   */
  async subtract(a: number, b: number): Promise<number> {
    return this.call<number>('subtract', [a, b]);
  }

  /**
   * 乘法运算
   * @param a - 被乘数
   * @param b - 乘数
   * @returns 乘法结果
   */
  async multiply(a: number, b: number): Promise<number> {
    return this.call<number>('multiply', [a, b]);
  }

  /**
   * 除法运算
   * @param a - 被除数
   * @param b - 除数
   * @returns 除法结果
   */
  async divide(a: number, b: number): Promise<number> {
    return this.call<number>('divide', [a, b]);
  }

  /**
   * 幂运算
   * @param base - 底数
   * @param exponent - 指数
   * @returns 幂运算结果
   */
  async power(base: number, exponent: number): Promise<number> {
    return this.call<number>('power', [base, exponent]);
  }

  /**
   * 获取所有可用方法
   * @returns 可用方法名称数组
   */
  async getMethods(): Promise<string[]> {
    return this.call<string[]>('getMethods');
  }
}

// 使用示例
async function main(): Promise<void> {
  const client = new RPCClient();

  try {
    console.log('🚀 开始RPC调用测试...\n');

    // 获取可用方法
    console.log('📋 获取可用方法:');
    const methods: string[] = await client.getMethods();
    console.log(methods.join(', '));
    console.log();

    // 加法测试
    console.log('🧮 加法测试: 15 + 27');
    const sum: number = await client.add(15, 27);
    console.log(`结果: ${sum}\n`);

    // 减法测试
    console.log('🧮 减法测试: 100 - 35');
    const difference: number = await client.subtract(100, 35);
    console.log(`结果: ${difference}\n`);

    // 乘法测试
    console.log('🧮 乘法测试: 12 * 8');
    const product: number = await client.multiply(12, 8);
    console.log(`结果: ${product}\n`);

    // 除法测试
    console.log('🧮 除法测试: 144 / 12');
    const quotient: number = await client.divide(144, 12);
    console.log(`结果: ${quotient}\n`);

    // 幂运算测试
    console.log('🧮 幂运算测试: 2^8');
    const powerResult: number = await client.power(2, 8);
    console.log(`结果: ${powerResult}\n`);

    // 错误处理测试
    console.log('❌ 错误处理测试: 除数为0');
    try {
      await client.divide(10, 0);
    } catch (error) {
      console.log(`捕获错误: ${(error as Error).message}\n`);
    }

    // 不存在的方法测试
    console.log('❌ 不存在的方法测试: invalidMethod');
    try {
      await client.call('invalidMethod', [1, 2]);
    } catch (error) {
      console.log(`捕获错误: ${(error as Error).message}\n`);
    }

  } catch (error) {
    console.error('❌ RPC调用失败:', (error as Error).message);
  }
}

// 如果直接运行此文件，则执行示例
if (require.main === module) {
  // 先启动服务器（这里假设服务器已经在运行）
  console.log('请确保先运行: npm start\n');

  // 等待服务器启动
  setTimeout(() => {
    main().catch(console.error);
  }, 1000);
}

// 导出RPCClient类供其他模块使用
export default RPCClient;
