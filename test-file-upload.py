import requests

url = 'http://localhost:5000/api/train'

csv_file_path = r'C:\Users\白煜恒\xwechat_files\wxid_d8qqowbdml4a22_e0ae\msg\file\2026-02\火车站数据4.csv'

print('开始测试文件上传...')

try:
    with open(csv_file_path, 'rb') as f:
        files = {'file': f}
        response = requests.post(url, files=files)
        
    print(f'状态码: {response.status_code}')
    print(f'响应内容: {response.json()}')
    
    if response.status_code == 200:
        print('✅ 文件上传成功！')
    else:
        print('❌ 文件上传失败')
        
except Exception as e:
    print(f'❌ 测试失败: {str(e)}')
