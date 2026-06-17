$mysqlPath = "C:\xampp\mysql\bin\mysql.exe"
if (-not (Test-Path $mysqlPath)) {
    Write-Host "MySQL non trouvé !" -ForegroundColor Red
    exit 1
}

Write-Host "Installation de la base de données..." -ForegroundColor Yellow
& $mysqlPath -u root < "schema.sql"

if ($LASTEXITCODE -eq 0) {
    Write-Host "Base de données installée avec succès !" -ForegroundColor Green
    Write-Host "Login: admin" -ForegroundColor Cyan
    Write-Host "Mot de passe: Admin123!" -ForegroundColor Cyan
} else {
    Write-Host "Erreur lors de l'installation" -ForegroundColor Red
}
