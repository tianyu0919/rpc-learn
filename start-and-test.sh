#!/bin/bash

echo "🚀 启动RPC服务器..."
npx ts-node server.ts &
SERVER_PID=$!

echo "⏳ 等待服务器启动..."
sleep 2

echo "🧪 运行RPC接口测试..."
npx ts-node test-rpc.ts

echo "🛑 停止服务器..."
kill $SERVER_PID 2>/dev/null

echo "✅ 测试完成！"
