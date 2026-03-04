// API测试工具函数
export async function testAPI(url, name) {
  try {
    console.log(`测试 ${name} API...`);
    console.log(`URL: ${url}`);
    
    const response = await fetch(url);
    console.log(`${name} API 状态码:`, response.status);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    console.log(`${name} API 响应:`, data);
    
    return {
      success: true,
      data: data
    };
  } catch (error) {
    console.error(`${name} API 错误:`, error);
    return {
      success: false,
      error: error.message
    };
  }
}

// 测试所有火车站API
export async function testAllRailwayAPIs() {
  console.log('开始测试所有火车站API...');
  
  const tests = [
    { url: 'http://localhost:3000/api/stations', name: '站点' },
    { url: 'http://localhost:3000/api/trains', name: '车次' },
    { url: 'http://localhost:3000/api/run-time', name: '运行时间' },
    { url: 'http://localhost:3000/api/prediction-features', name: '预测特征' },
    { url: 'http://localhost:3000/api/prediction-result', name: '预测结果' }
  ];
  
  const results = [];
  
  for (const test of tests) {
    const result = await testAPI(test.url, test.name);
    results.push({ ...test, ...result });
  }
  
  console.log('所有API测试完成:', results);
  return results;
}

// 立即执行测试
if (typeof window !== 'undefined') {
  // 在浏览器环境中运行
  window.testAllAPIs = testAllRailwayAPIs;
  console.log('API测试工具已加载，可调用 testAllAPIs() 测试所有API');
}
