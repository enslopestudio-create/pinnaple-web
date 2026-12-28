# Installer Storage Folder

Place the Windows installer executables inside this folder with the exact filenames below:

1. Standard Javator installer:
   ```
   public/storage/javator-setup.exe
   ```
   Served at: `/storage/javator-setup.exe`

2. Javator Modder Edition installer:
   ```
   public/storage/javator-modder-setup.exe
   ```
   Served at: `/storage/javator-modder-setup.exe`

3. Enterprise Javator installer (unlocked by a valid registered Enterprise code):
   ```
   public/storage/javator-enterprise-setup.exe
   ```
   Served at: `/storage/javator-enterprise-setup.exe`

All files are served with `Content-Disposition: attachment` headers on Cloudflare Workers and in the local server.
