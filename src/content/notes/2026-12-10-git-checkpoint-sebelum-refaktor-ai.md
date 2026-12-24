---
title: "Bikin Git Checkpoint Sebelum Minta AI Agent Refaktor Besar"
date: 2026-12-10 20:00:00 +0700
summary: "Kebiasaan 10 detik membuat commit sementara atau stash sebelum AI agent menyentuh banyak file, supaya rollback selalu bersih kalau arahnya melenceng."
tags: [git, ai, workflow, productivity]
category: "AI & Workflow"
draft: false
---

AI coding agent sangat cepat mengubah lima sampai sepuluh file sekaligus. Masalahnya, kalau konteks di tengah jalan melenceng dan *working tree* sudah tercampur sama perubahan kita sebelumnya, memilah mana yang harus dikembalikan bakal melelahkan.

Sebelum memberi perintah refaktor besar, biasakan kunci posisi kerja saat ini dulu:

```bash
git add -A && git commit -m "wip: checkpoint sebelum refaktor agent"
```

Atau jika belum ingin membuat *commit* di *history* lokal, simpan *snapshot* cepat tanpa mengotori *branch*:

```bash
git status --short
git stash push -u -m "pre-agent-checkpoint"
```

Kalau hasil refaktor agent ternyata kusut, tinggal kembali bersih dengan `git reset --hard HEAD` tanpa perlu debat panjang di ruang *chat*.
