---
title: "Cek Kesehatan HDD Bekas di Linux Secara Aman (Read-Only)"
date: 2026-12-14 21:10:00 +0700
summary: "Urutan perintah read-only dengan blockdev, smartctl, dan badblocks untuk mengaudit HDD bekas di USB dock tanpa risiko merusak data atau terputus auto-sleep."
tags: [linux, storage, hdd, homelab]
category: "Homelab & Self-Hosting"
draft: false
---

Kalau baru beli atau nemu HDD bekas buat *homelab*, jangan langsung diformat dan dipakai. Masalahnya, pas ngecek lewat USB dock (misalnya chipset JMicron), tes panjang `smartctl -t long` sering putus di tengah jalan dengan status `Aborted by host` karena dock otomatis masuk mode *sleep* setelah ~10 menit.

Urutan yang paling aman dan konsisten di Linux adalah kunci disk ke mode *read-only* dulu, cek status S.M.A.R.T., lalu jalankan *full surface read-only scan* dengan `badblocks` supaya dock tetap aktif terus:

```bash
# 1. Pastikan nama device-nya benar, lalu kunci jadi read-only
lsblk -o NAME,SIZE,MODEL,SERIAL,MOUNTPOINT
sudo blockdev --setro /dev/sdX

# 2. Cek ringkasan kesehatan S.M.A.R.T.
sudo smartctl -H -A /dev/sdX

# 3. Scan seluruh permukaan disk secara read-only (non-destruktif)
sudo badblocks -sv -b 4096 /dev/sdX
```

Ganti `/dev/sdX` dengan device target dari hasil `lsblk`. Fokus pantau angka `Reallocated_Sector_Ct`, `Current_Pending_Sector`, dan `Offline_Uncorrectable` di output `smartctl`.

Proses `badblocks` untuk HDD 500 GB–1 TB memang makan waktu beberapa jam, jadi paling enak dijalankan di dalam `tmux` biar aman ditinggal. Kalau hasil `badblocks` nol error dan angka sektor rusak di S.M.A.R.T. nggak ikut naik setelah scan selesai, disk relatif aman dipakai.
