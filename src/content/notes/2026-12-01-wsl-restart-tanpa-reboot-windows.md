---
title: "Restart WSL2 Tanpa Reboot Windows saat vmmemWSL Membengkak"
date: 2026-12-01 09:30:00 +0700
summary: "Cara mematikan dan menyalakan ulang engine WSL2 (dan membersihkan memori vmmemWSL) dalam hitungan detik tanpa perlu restart laptop."
tags: [wsl2, windows, memory, powershell]
category: "Windows & WSL"
draft: false
---

Saat habis *build* proyek besar atau menjalankan beberapa *container* Docker sekaligus, proses `vmmemWSL` di Task Manager kadang tetap menahan RAM meski aktivitas di Linux sudah berhenti.

Daripada me-restart Windows sepenuhnya, matikan saja VM WSL2 lewat PowerShell:

```powershell
wsl --shutdown
```

Tunggu sekitar 5–10 detik sampai `vmmemWSL` hilang dari Task Manager, lalu buka kembali tab Debian/Ubuntu di Windows Terminal. Jika memakai Docker Desktop, tunggu sebentar atau jalankan ulang engine Docker agar semua *container* dengan `restart: unless-stopped` naik otomatis.

> Untuk membatasi konsumsi RAM jangka panjang, atur `memory=6GB` dan `autoMemoryReclaim=gradual` di `%UserProfile%\.wslconfig`.
{: .prompt-tip }
