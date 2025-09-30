#!/bin/bash

echo "🚀 Node.js RPC项目演示 - 直接运行TypeScript"
echo "============================================="
echo ""

echo "📋 可用命令:"
echo "  npm start       - 启动服务器（直接运行TypeScript）"
echo "  npm run dev     - 开发模式（热重载）"
echo "  npm test        - 运行测试（直接运行TypeScript）"
echo "  npm run build   - 编译为JavaScript"
echo "  npm run start:prod - 生产模式（运行编译后的代码）"
echo ""

echo "🎯 推荐工作流程:"
echo "  开发阶段: npm run dev"
echo "  测试阶段: npm test"
echo "  生产部署: npm run start:prod"
echo ""

echo "🔥 开始演示..."
echo ""

# 演示快速启动和测试
echo "1️⃣ 快速启动测试（3秒）..."
npm start &
SERVER_PID=$!
sleep 3
kill $SERVER_PID 2>/dev/null
echo ""

echo "2️⃣ 运行完整测试套件..."
npm test
echo ""

echo "3️⃣ RPC概念演示..."
npx ts-node rpc-demo.ts
echo ""

echo "✅ 演示完成！"
echo ""
echo "💡 提示：你现在可以直接运行TypeScript文件，无需编译步骤！"
echo ""
echo "🎯 重点理解："
echo "  • 这是一个真正的RPC系统，使用JSON-RPC 2.0协议"
echo "  • 客户端调用就像本地方法：client.add(15, 27)"
echo "  • 底层传输是HTTP，但通信协议是RPC"
echo "  • 与REST API相比，RPC更注重方法调用而非资源操作"
