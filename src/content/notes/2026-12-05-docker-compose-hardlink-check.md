---
title: "Cek Apakah Hardlink Docker Compose Benar-Benar Jalan (stat inode)"
date: 2026-12-05 14:15:00 +0700
summary: "Perintah cepat dengan stat untuk memastikan file di folder torrent dan media berbagi inode yang sama — bukan terduplikasi dua kali."
tags: [docker, hardlink, homelab, arr-stack]
category: "Homelab & Self-Hosting"
draft: false
---

Setelah menyatukan *volume mount* ke `/data` untuk qBittorrent dan Sonarr/Radarr, jangan cuma berasumsi *hardlink* sudah aktif. Pastikan langsung lewat nomor `inode` dan jumlah *link* dengan `stat`:

```bash
stat /mnt/d/Media/torrents/movies/NamaFilm/film.mkv
stat /mnt/d/Media/media/movies/NamaFilm/film.mkv
```

Perhatikan dua angka pada output-nya:

* **`Inode`** kedua file harus **identik persis**.
* **`Links`** harus bernilai **`2`** (atau lebih), bukan `1`.

Jika nomor `Inode` berbeda dan `Links: 1`, artinya *container* masih melakukan *copy + delete* dua kali — biasanya karena path *mount* di `compose.yaml` belum memakai satu *root* `/data` yang sama.
