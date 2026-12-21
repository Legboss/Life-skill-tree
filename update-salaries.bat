@echo off
chcp 65001 >nul
rem Сбор зарплат локальной ИИ-моделью. Нужны Node.js 18+ и запущенный Ollama или LM Studio.
set /p CODE=Код страны (UA, PL, DE, US...): 
node tools\update-salaries.mjs %CODE%
pause
