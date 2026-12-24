---
title: "HDD Eksternal NTFS Gagal Mount di Linux (Error $BadClus -22)"
date: 2026-12-18 19:45:00 +0700
summary: "Solusi saat driver kernel ntfs3 menolak mount HDD eksternal bekas Windows dengan error $BadClus (-22) di Linux."
tags: [linux, storage, ntfs, homelab]
category: "Homelab & Self-Hosting"
draft: false
---

Pas mindahin HDD eksternal bekas Windows (format NTFS) ke server Linux, kadang proses *mount* gagal dan di `dmesg` muncul error seperti `$BadClus (-22)`. Penyebabnya biasanya driver kernel bawaan **`ntfs3`** yang cukup ketat terhadap struktur NTFS tertentu.

Solusinya, pakai **`ntfs-3g`** di `/etc/fstab` alih-alih `ntfs3`:

```text
UUID=<UUID-DISK> /mnt/backup ntfs-3g defaults,uid=1000,gid=1000,umask=002,nofail,x-systemd.device-timeout=15 0 0
```

Dua opsi terakhir di baris itu penting banget buat disk eksternal di server *headless*:

* **`nofail`**: kalau suatu saat dock USB dicabut, server tetap bisa *boot* normal tanpa nyangkut di *emergency mode*.
* **`x-systemd.device-timeout=15`**: mencegah proses *boot* menunggu terlalu lama (default-nya bisa 90 detik) saat disk tidak terpasang.

Kalau kamu pakai TLP buat manajemen daya di laptop server, jangan lupa masukkan ID USB dock ke `USB_DENYLIST` di konfigurasi TLP supaya port USB-nya nggak kena *autosuspend* mendadak saat sedang baca/tulis.
