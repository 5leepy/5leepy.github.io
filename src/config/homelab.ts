export interface HardwareSpec {
  key: string;
  label: string;
  value: string;
  detail: string;
}

export interface HomelabNode {
  id: string;
  column: 'host' | 'bridge' | 'service';
  group: string;
  name: string;
  subtitle: string;
  port?: string;
  status: 'online' | 'native' | 'container';
  description: string;
  details: string[];
  relatedPostSlugs: string[];
  url?: string;
}

export interface HomelabEdge {
  from: string;
  to: string;
  label: string;
}

export interface HomelabConfig {
  hostname: string;
  architectureSummary: string;
  powerProfile: string;
  hardware: HardwareSpec[];
  nodes: HomelabNode[];
  edges: HomelabEdge[];
}

export const HOMELAB_CONFIG: HomelabConfig = {
  hostname: 'thinkbox',
  architectureSummary:
    'Debian 13 (Trixie) Headless + Docker (/opt/stacks) + Caddy (*.box) + AdGuard Home + Tailscale',
  powerProfile: '15W TDP · Baterai UPS alami · 28 container aktif',
  hardware: [
    {
      key: 'device',
      label: 'Perangkat',
      value: 'ThinkPad E14 (Gen 1)',
      detail: 'Laptop bekas disulap jadi server bare-metal 24/7 yang senyap dan irit daya.',
    },
    {
      key: 'cpu',
      label: 'CPU & iGPU',
      value: 'Intel Core i5-10210U',
      detail: '4 Cores / 8 Threads, TDP 15W, plus Intel UHD QuickSync untuk hardware transcoding.',
    },
    {
      key: 'ram',
      label: 'RAM',
      value: '16 GB DDR4',
      detail: 'Lega menjalankan Debian 13 headless beserta seluruh stack Docker Compose.',
    },
    {
      key: 'os_disk',
      label: 'OS & Stacks',
      value: '512 GB NVMe SSD',
      detail: 'Partisi root (/) ext4 — Debian 13 Trixie, kernel 6.12, dan Docker root di /opt/stacks.',
    },
    {
      key: 'media_disk',
      label: 'Media & Backup',
      value: '1 TB SATA + 500 GB USB',
      detail: 'HDD internal /mnt/d (ext4) untuk pustaka media & HDD eksternal /mnt/backup (ext4).',
    },
    {
      key: 'network',
      label: 'Jaringan',
      value: '1 Gbps LAN + Tailscale',
      detail: 'Koneksi kabel utama 1 Gbps Ethernet plus mesh VPN WireGuard untuk akses remote aman.',
    },
  ],
  nodes: [
    {
      id: 'host',
      column: 'host',
      group: 'Bare-Metal OS',
      name: 'Debian 13 (Trixie)',
      subtitle: 'thinkbox · Headless 6.12',
      status: 'online',
      description:
        'Server bare-metal Linux headless tanpa overhead desktop atau WSL. Baterai internal ThinkPad bertindak sebagai UPS alami saat listrik rumah berkedip.',
      details: [
        'Kernel 6.12.x dengan akses iGPU Intel UHD QSV native ke container media.',
        'Dikelola lewat SSH dan Cockpit tanpa perlu monitor atau keyboard fisik.',
        'Koneksi utama menggunakan 1 Gbps Ethernet LAN.',
      ],
      relatedPostSlugs: [
        'homelab-thinkpad-hybrid-windows-wsl2-docker-tailscale',
        'troubleshooting-homelab-hybrid-windows-wsl2-docker',
      ],
    },
    {
      id: 'storage',
      column: 'host',
      group: 'Storage & Backup',
      name: 'Storage & Backup',
      subtitle: '512G NVMe · 1T Media · 500G USB',
      status: 'native',
      description:
        'Pemisahan storage yang rapi di atas filesystem ext4 native: NVMe untuk OS & stack Docker, HDD 1 TB untuk media pool terpadu, dan HDD USB 500 GB khusus backup.',
      details: [
        'Media stack memakai mount seragam /mnt/d/Media:/media dengan UMASK=002.',
        'Hardlink dan atomic move berjalan instan tanpa menyalin file dua kali.',
        'Backup eksternal terpasang di /mnt/backup dengan label ThinkboxBackup & opsi nofail.',
      ],
      relatedPostSlugs: [
        'troubleshooting-homelab-hybrid-windows-wsl2-docker',
        'homelab-thinkpad-hybrid-windows-wsl2-docker-tailscale',
      ],
    },
    {
      id: 'ingress',
      column: 'bridge',
      group: 'DNS & Reverse Proxy',
      name: 'Caddy + AdGuard Home',
      subtitle: '*.box Internal HTTPS & DNS',
      status: 'container',
      description:
        'Pintu masuk tunggal ke seluruh layanan rumah menggunakan domain lokal *.box dengan HTTPS internal dari Root CA Caddy dan wildcard rewrite di AdGuard Home.',
      details: [
        'Semua layanan web terhubung di external Docker network media-network.',
        'AdGuard Home memblokir iklan/tracker sekaligus menangani wildcard DNS *.box.',
        'Perangkat baru cukup menginstal Root CA internal via cert.box.',
      ],
      relatedPostSlugs: ['optimasi-ont-zte-f670l-router-tambahan-ipv6-tanpa-bridge-mode'],
    },
    {
      id: 'tailscale',
      column: 'bridge',
      group: 'Remote Mesh VPN',
      name: 'Tailscale Mesh',
      subtitle: 'WireGuard VPN + Subnet Route',
      status: 'online',
      description:
        'Akses aman ke seluruh layanan thinkbox dan jaringan rumah dari luar menggunakan WireGuard mesh VPN — nol port forwarding publik ke internet.',
      details: [
        'Mengaktifkan subnet route untuk menjangkau perangkat LAN dengan aman.',
        'Tetap bisa membuka seluruh subdomain *.box ketika sedang di luar rumah.',
      ],
      relatedPostSlugs: ['homelab-thinkpad-hybrid-windows-wsl2-docker-tailscale'],
      url: 'https://tailscale.com/',
    },
    {
      id: 'core',
      column: 'service',
      group: 'Core & Observability',
      name: 'Core & Observability',
      subtitle: 'Homepage · Dockge · Cockpit · Uptime Kuma · Beszel · Dozzle',
      status: 'container',
      description:
        'Panel kontrol dan pemantauan lengkap server: Homepage sebagai portal utama, Dockge untuk Compose YAML, Cockpit untuk host OS, Uptime Kuma, Beszel metrics, dan Dozzle live logs.',
      details: [
        'Semua stack dikelola terstruktur di /opt/stacks/<nama>.',
        'Akses cepat melalui home.box, dockge.box, cockpit.box, uptime.box, beszel.box, dan logs.box.',
      ],
      relatedPostSlugs: ['homelab-thinkpad-hybrid-windows-wsl2-docker-tailscale'],
    },
    {
      id: 'media',
      column: 'service',
      group: 'Media & QSV',
      name: 'Jellyfin & Seerr',
      subtitle: 'Streaming · Intel UHD QuickSync',
      status: 'container',
      description:
        'Server streaming keluarga Jellyfin lengkap dengan hardware transcoding Intel UHD QuickSync langsung di Linux, ditemani Seerr untuk request film dan serial.',
      details: [
        'Membaca pustaka media langsung dari HDD internal /mnt/d (ext4).',
        'Tersedia melalui jellyfin.box dan seerr.box.',
      ],
      relatedPostSlugs: ['homelab-thinkpad-hybrid-windows-wsl2-docker-tailscale'],
      url: 'https://jellyfin.org/',
    },
    {
      id: 'arr',
      column: 'service',
      group: 'Otomasi Media',
      name: '*arr & Download Stack',
      subtitle: 'Sonarr · Radarr · Bazarr · Prowlarr · qBittorrent · Cleanuparr · Profilarr · Maintainerr',
      status: 'container',
      description:
        'Ekosistem otomasi media penuh yang terhubung rapi: pencarian, subtitle, profil kualitas, download client, hingga kurasi dan pembersihan koleksi otomatis.',
      details: [
        'Unified mount /mnt/d/Media:/media + UMASK=002 menjamin atomic hardlink.',
        'Cleanuparr, Profilarr, dan Maintainerr menjaga kualitas & ruang disk tetap lega.',
      ],
      relatedPostSlugs: [
        'homelab-thinkpad-hybrid-windows-wsl2-docker-tailscale',
        'troubleshooting-homelab-hybrid-windows-wsl2-docker',
      ],
    },
    {
      id: 'automation',
      column: 'service',
      group: 'Tools & Automation',
      name: 'Tools & Automation',
      subtitle: 'n8n · GOWA · Paperless-ngx · Stirling-PDF · MeTube · Wallos',
      status: 'container',
      description:
        'Layanan produktivitas dan otomasi harian self-hosted: alur kerja n8n, gateway WhatsApp (GOWA), arsip dokumen Paperless-ngx, editor PDF, downloader MeTube, dan pelacak langganan Wallos.',
      details: [
        'Diakses rapi via n8n.box, wa.box, docs.box, pdf.box, metube.box, dan subs.box.',
        'Mendukung eksperimen workflow & otomasi tanpa bergantung pada SaaS berbayar.',
      ],
      relatedPostSlugs: ['dari-wsl-ke-homelab-docker-dan-era-ai'],
    },
  ],
  edges: [
    { from: 'host', to: 'ingress', label: 'media-network' },
    { from: 'host', to: 'tailscale', label: 'WireGuard' },
    { from: 'tailscale', to: 'ingress', label: 'Remote *.box' },
    { from: 'storage', to: 'media', label: '/mnt/d/Media' },
    { from: 'storage', to: 'arr', label: 'Hardlink IO' },
    { from: 'ingress', to: 'core', label: 'Internal TLS' },
    { from: 'ingress', to: 'media', label: 'Internal TLS' },
    { from: 'ingress', to: 'arr', label: 'Internal TLS' },
    { from: 'ingress', to: 'automation', label: 'Internal TLS' },
  ],
};
