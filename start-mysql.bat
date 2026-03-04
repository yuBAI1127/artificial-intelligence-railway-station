@echo off
echo 正在检查MySQL服务状态...
sc query MySQL80
if %errorlevel% equ 0 (
    echo MySQL80服务存在
    sc start MySQL80
    echo MySQL80服务启动命令已执行
) else (
    echo MySQL80服务不存在
    sc query MySQL
    if %errorlevel% equ 0 (
        echo MySQL服务存在
        sc start MySQL
        echo MySQL服务启动命令已执行
    ) else (
        echo MySQL服务不存在，请手动启动MySQL服务
        echo.
        echo 请尝试以下方法：
        echo 1. 打开MySQL Workbench连接数据库
        echo 2. 在服务管理器中启动MySQL服务
        echo 3. 使用命令行：services.msc
    )
)
pause