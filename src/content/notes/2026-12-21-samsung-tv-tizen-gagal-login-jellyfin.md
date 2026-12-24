---
title: "Fix Smart TV Samsung (Tizen) Gagal Login & Quick Connect di Jellyfin"
date: 2026-12-21 20:15:00 +0700
summary: "Server Jellyfin muncul di TV Samsung tapi login dan Quick Connect selalu gagal? Aktifkan EnableLegacyAuthorization di system.xml."
tags: [jellyfin, homelab, docker, troubleshooting]
category: "Homelab & Self-Hosting"
draft: false
---

Gejalanya cukup bikin bingung: di HP dan browser laptop, server Jellyfin normal-normal aja. Tapi di aplikasi Jellyfin Smart TV Samsung (Tizen), server terdeteksi, cuma setiap kali coba login — baik pakai password maupun Quick Connect — selalu gagal tanpa pesan yang jelas.

Pas dicek di log container Jellyfin, ketemu `ArgumentNullException` pada `POST /Users/authenticatebyname` (`request.App`) atau `POST /QuickConnect/Initiate` (`authorizationInfo.DeviceId`).

Penyebabnya: klien Jellyfin di Tizen masih mengirim *header* otorisasi lama (`X-Emby-Authorization`), sedangkan Jellyfin versi baru mematikan dukungan *header* legacy secara default (`EnableLegacyAuthorization` bernilai `false`).

Cara beresinnya cepat:

1. Stop dulu container Jellyfin supaya perubahan file tidak tertimpa saat shutdown:
   ```bash
   docker stop jellyfin
   ```
2. Buka file konfigurasi `config/system.xml` di direktori data Jellyfin, lalu ubah (atau tambahkan) baris ini jadi `true`:
   ```xml
   <EnableLegacyAuthorization>true</EnableLegacyAuthorization>
   ```
3. Jalankan lagi container-nya:
   ```bash
   docker start jellyfin
   ```

Setelah container naik lagi, login dan Quick Connect dari TV Samsung langsung normal kembali.
