
# ScamShield AI - Start frontend and backend

$project = $PSScriptRoot

# Start backend in a separate PowerShell window
Start-Process powershell -ArgumentList @(
    "-NoExit",
    "-Command",
    "Set-Location '$project\backend'; .\.venv\Scripts\Activate.ps1; uvicorn main:app --reload --port 8000"
)

# Start frontend in a separate PowerShell window
Start-Process powershell -ArgumentList @(
    "-NoExit",
    "-Command",
    "Set-Location '$project'; npm run dev"
)

Write-Host "ScamShield AI frontend and backend are starting..."
Write-Host "Frontend: http://localhost:5173"
Write-Host "Backend:  http://localhost:8000/docs"
