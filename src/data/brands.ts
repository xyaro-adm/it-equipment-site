/**
 * Бренды. `name` должен совпадать со значением колонки «Бренд» в CSV каталога,
 * `group` — с колонкой «Группа бренда (ваш список)».
 * Описания нейтральные: только линейки продуктов, без заявлений о статусе партнёра.
 */
export interface Brand {
  slug: string;
  name: string;
  group: string;
  lines: string[];
  about: string;
  /** Показывать на главной в блоке брендов */
  featured?: boolean;
}

export const brands: Brand[] = [
  { slug: 'dell', name: 'Dell', group: '01 Dell Technologies', featured: true,
    lines: ['PowerEdge', 'PowerStore', 'PowerScale', 'PowerVault', 'PowerSwitch', 'Precision'],
    about: 'Серверы PowerEdge, системы хранения PowerStore, PowerScale и PowerVault, сетевое оборудование и рабочие станции Precision.' },
  { slug: 'hpe', name: 'HPE', group: '02 HPE', featured: true,
    lines: ['ProLiant', 'Synergy', 'Alletra', 'Cray', 'Aruba Networking'],
    about: 'Серверы ProLiant, композитная инфраструктура Synergy, СХД Alletra, HPC-системы Cray и сетевые решения Aruba Networking.' },
  { slug: 'lenovo', name: 'Lenovo', group: '03 Lenovo', featured: true,
    lines: ['ThinkSystem', 'ThinkAgile', 'ThinkStation', 'ThinkEdge'],
    about: 'Серверы и СХД ThinkSystem, гиперконвергентные ThinkAgile, периферийные ThinkEdge и рабочие станции ThinkStation.' },
  { slug: 'supermicro', name: 'Supermicro', group: '04 Supermicro', featured: true,
    lines: ['Hyper', 'CloudDC', 'BigTwin', 'GrandTwin', 'GPU SuperServer', 'SuperBlade'],
    about: 'Серверные платформы и готовые системы: от компактных узлов до GPU-серверов и многоузловых решений.' },
  { slug: 'cisco', name: 'Cisco', group: '05 Cisco', featured: true,
    lines: ['Catalyst', 'Nexus', 'UCS', 'Meraki', 'Secure Firewall'],
    about: 'Коммутаторы Catalyst и Nexus, серверы UCS, облачно управляемые Meraki и межсетевые экраны Secure Firewall.' },
  { slug: 'fujitsu', name: 'Fujitsu', group: '06 Fujitsu',
    lines: ['PRIMERGY', 'ETERNUS'],
    about: 'Серверы PRIMERGY и системы хранения ETERNUS (серверный бизнес передан Fsas Technologies).' },
  { slug: 'inspur', name: 'Inspur', group: '07 Inspur / KAYTUS',
    lines: ['NF', 'NE', 'i24'],
    about: 'Серверы Inspur, в том числе GPU-платформы для ИИ.' },
  { slug: 'kaytus', name: 'KAYTUS', group: '07 Inspur / KAYTUS',
    lines: ['KR', 'KE', 'MotusAI'],
    about: 'Серверы и GPU-платформы KAYTUS для облаков и ИИ.' },
  { slug: 'aivres', name: 'Aivres', group: '07 Inspur / KAYTUS',
    lines: ['KR'],
    about: 'Серверные платформы Aivres.' },
  { slug: 'huawei', name: 'Huawei', group: '08 Huawei / xFusion',
    lines: ['OceanStor', 'CloudEngine', 'NetEngine'],
    about: 'Системы хранения OceanStor, коммутаторы CloudEngine и маршрутизаторы NetEngine.' },
  { slug: 'xfusion', name: 'xFusion', group: '08 Huawei / xFusion', featured: true,
    lines: ['FusionServer'],
    about: 'Серверы FusionServer — стоечные, многоузловые и GPU-платформы.' },
  { slug: 'ibm', name: 'IBM', group: '09 IBM',
    lines: ['Power', 'FlashSystem', 'Storage Scale System', 'LinuxONE', 'IBM Z'],
    about: 'Серверы Power, СХД FlashSystem и Storage Scale System, мейнфреймы IBM Z и LinuxONE.' },
  { slug: 'oracle', name: 'Oracle', group: '10 Oracle',
    lines: ['Exadata', 'Server X', 'ZFS Storage'],
    about: 'Программно-аппаратные комплексы Exadata, серверы Oracle и хранилища ZFS Storage.' },
  { slug: 'gigabyte', name: 'Gigabyte', group: '11 Gigabyte',
    lines: ['R-series', 'G-series', 'H-series', 'E-series'],
    about: 'Стоечные, GPU- и многоузловые серверы, серверные платы.' },
  { slug: 'asus', name: 'ASUS', group: '12 ASUS',
    lines: ['RS', 'ESC', 'Pro WS'],
    about: 'Серверы RS, GPU-серверы ESC и рабочие станции.' },
  { slug: 'qct', name: 'QCT', group: '13 QCT / Wiwynn',
    lines: ['QuantaGrid', 'QuantaPlex', 'QuantaEdge'],
    about: 'Серверы QuantaGrid, многоузловые QuantaPlex и периферийные QuantaEdge.' },
  { slug: 'wiwynn', name: 'Wiwynn', group: '13 QCT / Wiwynn',
    lines: ['OCP-серверы'],
    about: 'Серверы и стойки по стандартам Open Compute Project.' },
  { slug: 'netapp', name: 'NetApp', group: '14 NetApp', featured: true,
    lines: ['AFF', 'ASA', 'FAS', 'E-Series', 'StorageGRID'],
    about: 'All-flash и гибридные СХД AFF, ASA и FAS, системы E-Series и объектное хранилище StorageGRID.' },
  { slug: 'pure-storage', name: 'Pure Storage', group: '15 Pure Storage',
    lines: ['FlashArray', 'FlashBlade'],
    about: 'All-flash массивы FlashArray и FlashBlade.' },
  { slug: 'hitachi-vantara', name: 'Hitachi Vantara', group: '16 Hitachi Vantara',
    lines: ['VSP One'],
    about: 'Системы хранения Virtual Storage Platform.' },
  { slug: 'juniper', name: 'Juniper', group: '17 Juniper / Arista',
    lines: ['EX', 'QFX', 'MX', 'PTX', 'SRX', 'Mist'],
    about: 'Коммутаторы EX и QFX, маршрутизаторы MX и PTX, межсетевые экраны SRX, Wi-Fi Mist.' },
  { slug: 'arista', name: 'Arista', group: '17 Juniper / Arista', featured: true,
    lines: ['7000 Series', '720 Series', 'CloudVision'],
    about: 'Коммутаторы для дата-центров и кампусов серий 7000 и 700.' },
  { slug: 'seagate', name: 'Seagate', group: '18 Seagate / WD (HGST) / SanDisk',
    lines: ['Exos', 'IronWolf Pro', 'Nytro'],
    about: 'Жёсткие диски Exos и IronWolf Pro, корпоративные SSD.' },
  { slug: 'western-digital', name: 'Western Digital', group: '18 Seagate / WD (HGST) / SanDisk',
    lines: ['Ultrastar', 'WD Red Pro'],
    about: 'Корпоративные жёсткие диски Ultrastar и платформы хранения.' },
  { slug: 'sandisk', name: 'SanDisk', group: '18 Seagate / WD (HGST) / SanDisk',
    lines: ['DC SN', 'Ultrastar DC SSD'],
    about: 'Корпоративные SSD и флеш-память.' },
  { slug: 'samsung', name: 'Samsung', group: '19 Samsung / Micron / SK hynix', featured: true,
    lines: ['PM1743', 'PM9A3', 'DDR5 RDIMM'],
    about: 'Корпоративные NVMe SSD и серверная память DDR5.' },
  { slug: 'micron', name: 'Micron', group: '19 Samsung / Micron / SK hynix',
    lines: ['9550', '7500', '6500 ION', 'DDR5 RDIMM'],
    about: 'NVMe SSD для дата-центров и серверная память.' },
  { slug: 'sk-hynix', name: 'SK hynix', group: '19 Samsung / Micron / SK hynix',
    lines: ['PE-series', 'DDR5 RDIMM', 'HBM'],
    about: 'Корпоративные SSD, серверная память DDR5 и HBM.' },
  { slug: 'solidigm', name: 'Solidigm', group: '19 Samsung / Micron / SK hynix',
    lines: ['D7', 'D5'],
    about: 'Корпоративные SSD серий D7 и D5, включая накопители высокой ёмкости.' },
  { slug: 'nvidia', name: 'NVIDIA', group: '20 Broadcom / NVIDIA / Intel', featured: true,
    lines: ['HGX', 'DGX', 'Spectrum', 'Quantum InfiniBand', 'ConnectX', 'BlueField', 'RTX PRO'],
    about: 'Ускорители и платформы HGX/DGX, коммутаторы Spectrum и Quantum, адаптеры ConnectX и DPU BlueField.' },
  { slug: 'intel', name: 'Intel', group: '20 Broadcom / NVIDIA / Intel', featured: true,
    lines: ['Xeon', 'Gaudi', 'Ethernet E810', 'IPU'],
    about: 'Процессоры Xeon, ускорители Gaudi и сетевые адаптеры Intel Ethernet.' },
  { slug: 'broadcom', name: 'Broadcom', group: '20 Broadcom / NVIDIA / Intel',
    lines: ['MegaRAID', 'HBA', 'Emulex', 'Brocade', 'NetXtreme'],
    about: 'RAID-контроллеры и HBA, FC-адаптеры Emulex, коммутаторы Brocade, сетевые адаптеры NetXtreme.' },
  { slug: 'altera', name: 'Altera', group: '20 Broadcom / NVIDIA / Intel',
    lines: ['Agilex', 'Stratix'],
    about: 'ПЛИС Agilex и Stratix.' },
  { slug: 'amd', name: 'AMD', group: '21 AMD', featured: true,
    lines: ['EPYC', 'Instinct', 'Alveo', 'Pensando'],
    about: 'Серверные процессоры EPYC, ускорители Instinct, адаптивные карты Alveo и DPU Pensando.' },
];

export function brandBySlug(slug: string) {
  return brands.find((b) => b.slug === slug);
}

export function brandByName(name: string) {
  const n = name.trim().toLowerCase();
  return brands.find((b) => b.name.toLowerCase() === n);
}
