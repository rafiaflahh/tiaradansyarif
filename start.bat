@echo off
set NODE_ENV=production
if "%PORT%"=="" set PORT=3001
if "%HOSTNAME%"=="" set HOSTNAME=127.0.0.1
if "%DATABASE_URI%"=="" set DATABASE_URI=file:./wedding-invitation.db
if "%PAYLOAD_SECRET%"=="" set PAYLOAD_SECRET=dev-secret-change-me
if "%NEXT_PUBLIC_SITE_URL%"=="" set NEXT_PUBLIC_SITE_URL=http://localhost/wedding-invitation-blue
node "%~dp0server.js"
