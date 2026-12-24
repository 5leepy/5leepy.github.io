---
title: "Caddy Reload Tidak Membaca Domain Baru (tlsv1 alert internal error)"
date: 2026-12-24 19:30:00 +0700
summary: "Kenapa caddy reload bilang 'config is unchanged' setelah edit Caddyfile di Docker, dan kenapa penyebabnya ada di bind mount satu file."
tags: [docker, caddy, homelab, troubleshooting]
category: "Homelab & Self-Hosting"
draft: false
---

Pas nambah subdomain lokal `*.box` baru di `Caddyfile` lalu menjalankan `caddy reload`, browser malah melempar `tlsv1 alert internal error`. Anehnya, log Caddy justru bilang `config is unchanged`, padahal file di host jelas-jelas sudah berubah.

Penyebabnya klasik di Docker: saya me-mount **satu file tunggal** langsung ke container:

```yaml
volumes:
  - /opt/stacks/caddy/Caddyfile:/etc/caddy/Caddyfile
```

Saat editor atau skrip menyimpan file dengan cara menulis file baru lalu me-replace yang lama, nomor *inode* file di host ikut berganti. Sementara itu, container Caddy masih mengikat *inode* file yang lama, jadi `caddy reload` tetap membaca isi konfigurasi sebelum diedit.

Solusi cepatnya: restart container supaya Docker me-mount ulang *inode* terbarunya, lalu validasi konfigurasinya:

```bash
docker restart caddy
docker exec caddy caddy validate --config /etc/caddy/Caddyfile
```

Kalau nggak mau ketemu masalah ini lagi ke depannya, opsi yang lebih rapi adalah mount **satu folder** (misalnya `./conf:/etc/caddy`) alih-alih satu file tunggal.
