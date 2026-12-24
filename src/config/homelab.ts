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
  hostname: 'nadir-thinkpad',
  architectureSummary: 'Hybrid Windows 11 Pro + WSL2 Debian 12 + Docker Compose',
  powerProfile: '15W TDP · Baterai internal sebagai UPS alami',
  hardware: [
    {
      key: 'device',
      label: 'Perangkat',
      value: 'ThinkPad E14 (Gen 1)',
      detail: 'Laptop bekas disulap jadi server 24/7 hemat daya dan senyap.',
    },
    {
      key: 'cpu',
      label: 'CPU',
      value: 'Intel Core i5-10210U',
      detail: '4 Cores / 8 Threads, TDP 15W efisien untuk operasional nonstop.',
    },
    {
      key: 'ram',
      label: 'RAM',
      value: '16 GB DDR4',
      detail: 'Cukup lega untuk host Windows 11, WSL2 Debian, dan stack Docker.',
    },
    {
      key: 'os_disk',
      label: 'OS & Docker',
      value: '512 GB NVMe SSD',
      detail: 'Drive C:\\ — Windows 11 Pro, WSL2 Debian 12, Docker, dan repo kerja.',
    },
    {
      key: 'media_disk',
      label: 'Media Pool',
      value: '1 TB 2.5" SATA HDD',
      detail: 'Drive D:\\Media — pustaka film, serial, dan download unified mount.',
    },
    {
      key: 'network',
      label: 'Jaringan',
      value: '1 Gbps Ethernet LAN',
      detail: 'Koneksi kabel utama ke router + Wi-Fi 6 sebagai cadangan.',
    },
  ],
  nodes: [
    {
      id: 'host',
      column: 'host',
      group: 'Host OS',
      name: 'Windows 11 Pro',
      subtitle: 'nadir-thinkpad · 15W',
      status: 'native',
      description:
        'Host utama 24/7 dengan baterai internal sebagai UPS alami saat listrik padam. Menangani perangkat keras, storage NTFS, dan layanan media yang butuh akselerasi QuickSync langsung.',
      details: [
        'Baterai internal menjaga server tetap hidup saat listrik berkedip.',
        'Koneksi utama lewat 1 Gbps Ethernet LAN.',
        'Mengakses seluruh layanan Linux di sebelahnya via WSL2.',
      ],
      relatedPostSlugs: [
        'homelab-thinkpad-hybrid-windows-wsl2-docker-tailscale',
        'troubleshooting-homelab-hybrid-windows-wsl2-docker',
      ],
    },
    {
      id: 'storage',
      column: 'host',
      group: 'Unified Storage',
      name: 'D:\\Media',
      subtitle: '1 TB SATA HDD',
      status: 'native',
      description:
        'Titik penyimpanan media terpadu yang dibaca langsung oleh Jellyfin di Windows dan di-mount tunggal ke WSL2 (/mnt/d/Media -> /data) agar hardlink serta atomic move bekerja instan.',
      details: [
        'Mengikuti prinsip unified volume mount ala TRaSH Guides.',
        'Menghilangkan copy & delete dua kali yang menyiksa disk.',
        'Izin file (PUID/PGID) jauh lebih konsisten di semua container.',
      ],
      relatedPostSlugs: [
        'troubleshooting-homelab-hybrid-windows-wsl2-docker',
        'homelab-thinkpad-hybrid-windows-wsl2-docker-tailscale',
      ],
    },
    {
      id: 'wsl',
      column: 'bridge',
      group: 'Container Engine',
      name: 'WSL2 Debian 12',
      subtitle: 'Docker Compose Stacks',
      status: 'online',
      description:
        'Lapisan Linux ringan di dalam Windows yang menjalankan seluruh container Docker per file docker-compose.yml agar terisolasi, bersih, dan mudah di-backup.',
      details: [
        'Menggunakan unified bind mount /mnt/d/Media ke /data.',
        'Stack terpisah per fungsi sehingga perubahan tidak saling mengganggu.',
        'Mendukung database aplikasi seperti PostgreSQL 15.',
      ],
      relatedPostSlugs: [
        'homelab-thinkpad-hybrid-windows-wsl2-docker-tailscale',
        'troubleshooting-homelab-hybrid-windows-wsl2-docker',
      ],
    },
    {
      id: 'jellyfin',
      column: 'service',
      group: 'Media Native',
      name: 'Jellyfin',
      subtitle: 'Streaming Server',
      port: ':8096',
      status: 'native',
      description:
        'Media server yang jalan native di Windows agar langsung membaca D:\\Media dan memanfaatkan hardware tanpa overhead tambahan. Siap ditonton dari Smart TV, laptop, maupun HP.',
      details: [
        'Indeks poster, sinopsis, dan subtitle otomatis.',
        'Akses cepat di jaringan lokal melalui port 8096.',
      ],
      relatedPostSlugs: [
        'homelab-thinkpad-hybrid-windows-wsl2-docker-tailscale',
        'troubleshooting-homelab-hybrid-windows-wsl2-docker',
      ],
      url: 'https://jellyfin.org/',
    },
    {
      id: 'dockge',
      column: 'service',
      group: 'Manajemen',
      name: 'Dockge',
      subtitle: 'Compose Stack UI',
      port: ':5001',
      status: 'container',
      description:
        'Manajer stack Docker Compose berbasis web yang enteng dan transparan: semua perubahan tetap tersimpan sebagai file compose.yaml standar yang mudah diedit via terminal atau di-backup.',
      details: [
        'Tidak mengunci konfigurasi di balik database internal.',
        'Monitoring log container cepat langsung dari browser.',
      ],
      relatedPostSlugs: ['homelab-thinkpad-hybrid-windows-wsl2-docker-tailscale'],
      url: 'https://github.com/louislam/dockge',
    },
    {
      id: 'pihole',
      column: 'service',
      group: 'Jaringan & DNS',
      name: 'Pi-hole',
      subtitle: 'DNS Sinkhole',
      port: ':53 / :8053',
      status: 'container',
      description:
        'Pemblokir iklan dan tracker di level jaringan rumah. Begitu DNS router diarahkan ke Pi-hole, semua perangkat — dari laptop, HP, sampai Smart TV — langsung terlindungi tanpa ekstensi browser.',
      details: [
        'Menangani query DNS rumah secara lokal dan ringan.',
        'Bekerja mulus bersama optimasi router ONT ZTE F670L.',
      ],
      relatedPostSlugs: [
        'homelab-thinkpad-hybrid-windows-wsl2-docker-tailscale',
        'optimasi-ont-zte-f670l-router-tambahan-ipv6-tanpa-bridge-mode',
      ],
      url: 'https://pi-hole.net/',
    },
    {
      id: 'tailscale',
      column: 'service',
      group: 'Akses Aman',
      name: 'Tailscale',
      subtitle: 'WireGuard Mesh VPN',
      status: 'online',
      description:
        'Mesh VPN terenkripsi berbasis WireGuard untuk mengakses seluruh layanan rumah dari mana saja tanpa perlu membuka port forwarding publik di router ISP.',
      details: [
        'Zero public exposure — aman dari pemindaian port internet.',
        'Menghubungkan laptop kerja, HP, dan nadir-thinkpad langsung.',
      ],
      relatedPostSlugs: ['homelab-thinkpad-hybrid-windows-wsl2-docker-tailscale'],
      url: 'https://tailscale.com/',
    },
    {
      id: 'arr',
      column: 'service',
      group: 'Otomasi Media',
      name: '*arr Stack',
      subtitle: 'Prowlarr · Sonarr · Radarr · Bazarr',
      status: 'container',
      description:
        'Ekosistem otomasi koleksi media rumah yang saling terhubung: Prowlarr + FlareSolverr untuk indexer, Sonarr & Radarr untuk serial/film, Bazarr untuk subtitle, Jellyseerr untuk request keluarga, dan qBittorrent sebagai download client.',
      details: [
        'Berbagi satu titik mount /data untuk hardlink instan.',
        'Jellyseerr memudahkan anggota keluarga request tontonan dari web.',
        'FlareSolverr membantu melewati proteksi Cloudflare di indexer.',
      ],
      relatedPostSlugs: [
        'homelab-thinkpad-hybrid-windows-wsl2-docker-tailscale',
        'troubleshooting-homelab-hybrid-windows-wsl2-docker',
      ],
    },
  ],
  edges: [
    { from: 'host', to: 'wsl', label: 'WSL2 VM Bridge' },
    { from: 'host', to: 'jellyfin', label: 'Native Process' },
    { from: 'storage', to: 'jellyfin', label: 'D:\\Media' },
    { from: 'storage', to: 'wsl', label: '/mnt/d/Media -> /data' },
    { from: 'wsl', to: 'dockge', label: 'compose.yaml' },
    { from: 'wsl', to: 'pihole', label: 'DNS :53' },
    { from: 'wsl', to: 'tailscale', label: 'Mesh Tunnel' },
    { from: 'wsl', to: 'arr', label: 'Hardlink IO' },
  ],
};
