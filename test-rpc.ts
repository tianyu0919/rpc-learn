// 简单的RPC接口测试脚本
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
 * 发送RPC请求的辅助函数
 * @param method - 要调用的方法名
 * @param params - 方法参数数组
 * @param callback - 回调函数
 */
function rpcCall(
  method: string,
  params: number[],
  callback: (error: Error | null, response?: RPCResponse) => void
): void {
  const postData: string = JSON.stringify({
    jsonrpc: '2.0',
    method: method,
    params: params,
    id: 1
  } as RPCRequest);

  const options: http.RequestOptions = {
    hostname: 'localhost',
    port: 3001,
    path: '/rpc',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(postData)
    }
  };

  const req = http.request(options, (res: http.IncomingMessage) => {
    let data: string = '';

    res.on('data', (chunk: Buffer) => {
      data += chunk;
    });

    res.on('end', () => {
      try {
        const response: RPCResponse = JSON.parse(data);
        callback(null, response);
      } catch (error) {
        callback(error as Error);
      }
    });
  });

  req.on('error', (error: Error) => {
    callback(error);
  });

  req.write(postData);
  req.end();
}

/**
 * 测试健康检查
 * @param callback - 回调函数
 */
function testHealth(callback: (error?: Error) => void): void {
  http.get('http://localhost:3001/health', (res: http.IncomingMessage) => {
    let data: string = '';

    res.on('data', (chunk: Buffer) => {
      data += chunk;
    });

    res.on('end', () => {
      try {
        const response = JSON.parse(data);
        console.log('✅ 健康检查:', response.status);
        callback();
      } catch (error) {
        callback(error as Error);
      }
    });
  }).on('error', (error: Error) => {
    callback(error);
  });
}

/**
 * 运行所有测试
 */
async function runTests(): Promise<void> {
  console.log('🧪 开始RPC接口测试...\n');

  try {
    // 等待服务器启动
    await new Promise<void>((resolve) => setTimeout(resolve, 1000));

    // 健康检查测试
    await new Promise<void>((resolve, reject) => {
      testHealth((error?: Error) => {
        if (error) {
          reject(error);
        } else {
          resolve();
        }
      });
    });

    // 加法测试
    await new Promise<void>((resolve, reject) => {
      rpcCall('add', [10, 5], (error: Error | null, response?: RPCResponse) => {
        if (error) {
          reject(error);
        } else if (response && response.result !== undefined) {
          console.log(`✅ 加法测试 10 + 5 = ${response.result}`);
          resolve();
        } else {
          reject(new Error('响应中没有结果字段'));
        }
      });
    });

    // 减法测试
    await new Promise<void>((resolve, reject) => {
      rpcCall('subtract', [20, 8], (error: Error | null, response?: RPCResponse) => {
        if (error) {
          reject(error);
        } else if (response && response.result !== undefined) {
          console.log(`✅ 减法测试 20 - 8 = ${response.result}`);
          resolve();
        } else {
          reject(new Error('响应中没有结果字段'));
        }
      });
    });

    // 乘法测试
    await new Promise<void>((resolve, reject) => {
      rpcCall('multiply', [7, 6], (error: Error | null, response?: RPCResponse) => {
        if (error) {
          reject(error);
        } else if (response && response.result !== undefined) {
          console.log(`✅ 乘法测试 7 * 6 = ${response.result}`);
          resolve();
        } else {
          reject(new Error('响应中没有结果字段'));
        }
      });
    });

    // 除法测试
    await new Promise<void>((resolve, reject) => {
      rpcCall('divide', [15, 3], (error: Error | null, response?: RPCResponse) => {
        if (error) {
          reject(error);
        } else if (response && response.result !== undefined) {
          console.log(`✅ 除法测试 15 / 3 = ${response.result}`);
          resolve();
        } else {
          reject(new Error('响应中没有结果字段'));
        }
      });
    });

    // 错误处理测试
    await new Promise<void>((resolve, reject) => {
      rpcCall('divide', [10, 0], (error: Error | null, response?: RPCResponse) => {
        if (response && response.error) {
          console.log(`✅ 错误处理测试成功: ${response.error.message}`);
          resolve();
        } else {
          reject(new Error('期望的错误响应未收到'));
        }
      });
    });

    // 获取方法列表测试
    await new Promise<void>((resolve, reject) => {
      rpcCall('getMethods', [], (error: Error | null, response?: RPCResponse) => {
        if (error) {
          reject(error);
        } else if (response && response.result !== undefined) {
          const resultArray = response.result as string[];
          console.log(`✅ 获取方法列表测试: ${resultArray.join(', ')}`);
          resolve();
        } else {
          reject(new Error('响应中没有结果字段'));
        }
      });
    });

    console.log('\n🎉 所有测试通过！RPC接口工作正常。');

  } catch (error) {
    console.error('\n❌ 测试失败:', (error as Error).message);
  }
}

// 运行测试
runTests().catch((error: Error) => {
  console.error('未捕获的错误:', error.message);
});
