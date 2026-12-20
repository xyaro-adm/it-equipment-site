/**
 * Верхнее меню. Пункты-ссылки на поиск внутри раздела (?q=) работают
 * и сейчас, а после загрузки полного каталога покажут нужные модели.
 */
export interface MenuCol {
  title: string;
  href?: string;
  links: { label: string; href: string; all?: boolean }[];
}
export interface MenuItem {
  label: string;
  href: string;
  cols?: MenuCol[];
  foot?: string;
}

const s = (sec: string, sub?: string) => `/catalog/${sec}/${sub ? `${sub}/` : ''}`;
const q = (sec: string, query: string) => `/catalog/${sec}/?q=${encodeURIComponent(query)}`;

export const mainMenu: MenuItem[] = [
  {
    label: 'Серверы',
    href: s('servery'),
    cols: [
      { title: 'По типу', href: s('servery'), links: [
        { label: 'Стоечные серверы', href: s('servery', 'stoechnye-servery') },
        { label: 'Башенные серверы', href: s('servery', 'bashennye-servery') },
        { label: 'Блейд-серверы', href: s('servery', 'bleyd-servery') },
        { label: 'Многоузловые серверы', href: s('servery', 'mnogouzlovye-servery') },
        { label: 'Серверы хранения', href: s('servery', 'servery-khraneniya') },
        { label: 'Все серверы', href: s('servery'), all: true },
      ]},
      { title: 'Dell PowerEdge', href: q('servery', 'Dell'), links: [
        { label: 'PowerEdge 17G', href: q('servery', 'PowerEdge 17G') },
        { label: 'PowerEdge 16G', href: q('servery', 'PowerEdge 16G') },
        { label: 'PowerEdge 15G', href: q('servery', 'PowerEdge 15G') },
        { label: 'Dell PowerEdge R760', href: '/product/dell-poweredge-r760/' },
      ]},
      { title: 'HPE ProLiant', href: q('servery', 'HPE'), links: [
        { label: 'ProLiant Gen12', href: q('servery', 'Gen12') },
        { label: 'ProLiant Gen11', href: q('servery', 'Gen11') },
        { label: 'ProLiant Gen10 Plus', href: q('servery', 'Gen10 Plus') },
      ]},
      { title: 'Lenovo ThinkSystem', href: q('servery', 'Lenovo'), links: [
        { label: 'ThinkSystem V4', href: q('servery', 'V4') },
        { label: 'ThinkSystem V3', href: q('servery', 'V3') },
        { label: 'ThinkAgile (HCI)', href: q('servery', 'ThinkAgile') },
      ]},
      { title: 'Другие бренды', links: [
        { label: 'Supermicro', href: q('servery', 'Supermicro') },
        { label: 'xFusion FusionServer', href: q('servery', 'xFusion') },
        { label: 'Fujitsu PRIMERGY', href: q('servery', 'PRIMERGY') },
        { label: 'Gigabyte, ASUS, KAYTUS', href: '/brands/' },
      ]},
    ],
    foot: 'Не нашли модель? Пришлите парт-номер или спецификацию — подберём аналог.',
  },
  {
    label: 'GPU и ИИ',
    href: s('gpu-servery'),
    cols: [
      { title: 'Платформы NVIDIA', href: s('gpu-servery'), links: [
        { label: 'Узлы NVIDIA HGX', href: s('gpu-servery', 'uzly-nvidia-hgx') },
        { label: 'Системы NVIDIA DGX', href: s('gpu-servery', 'sistemy-nvidia-dgx') },
        { label: 'Кластеры и стойки', href: s('gpu-servery', 'klastery') },
      ]},
      { title: 'Серверы под GPU', links: [
        { label: 'Серверы под карты PCIe', href: s('gpu-servery', 'servery-pod-karty-pcie') },
        { label: 'Платформы без ускорителей', href: s('gpu-servery', 'platformy-bez-uskoriteley') },
        { label: 'Мосты и комплекты для GPU', href: s('gpu-servery', 'mosty-i-komplekty-dlya-gpu') },
      ]},
      { title: 'Ускорители', links: [
        { label: 'Ускорители NVIDIA', href: s('gpu-servery', 'otdelnye-uskoriteli-nvidia') },
        { label: 'AMD Instinct и Intel Gaudi', href: s('gpu-servery', 'uskoriteli-amd-i-intel') },
        { label: 'Настольные ИИ-компьютеры', href: s('gpu-servery', 'nastolnye-ii-kompyutery') },
      ]},
      { title: 'Под задачу', links: [
        { label: 'Инфраструктура для ИИ', href: '/solutions/ai-gpu/' },
        { label: 'Сеть для GPU-кластера', href: '/solutions/datacenter-network/' },
        { label: 'Подбор с инженером', href: '/request/' },
      ]},
    ],
  },
  {
    label: 'СХД',
    href: s('nakopiteli-i-skhd'),
    cols: [
      { title: 'Системы хранения', href: s('nakopiteli-i-skhd'), links: [
        { label: 'Дисковые массивы', href: s('nakopiteli-i-skhd', 'diskovye-massivy') },
        { label: 'Сетевые хранилища NAS', href: s('nakopiteli-i-skhd', 'setevye-khranilishcha-nas') },
        { label: 'Хранилища SAN', href: s('nakopiteli-i-skhd', 'khranilishcha-san') },
        { label: 'Объектные и HPC', href: s('nakopiteli-i-skhd', 'obektnye-i-hpc-khranilishcha') },
        { label: 'Дисковые полки', href: s('nakopiteli-i-skhd', 'diskovye-polki') },
      ]},
      { title: 'Накопители', links: [
        { label: 'Жёсткие диски', href: s('nakopiteli-i-skhd', 'zhestkie-diski') },
        { label: 'SSD SAS и SATA', href: s('nakopiteli-i-skhd', 'ssd-sas-i-sata') },
        { label: 'SSD NVMe', href: s('nakopiteli-i-skhd', 'ssd-nvme') },
      ]},
      { title: 'Резервное копирование', links: [
        { label: 'Ленточные накопители', href: s('nakopiteli-i-skhd', 'lentochnye-nakopiteli') },
        { label: 'Системы резервного копирования', href: s('nakopiteli-i-skhd', 'sistemy-rezervnogo-kopirovaniya') },
        { label: 'Решение: хранение и бэкап', href: '/solutions/storage-backup/' },
      ]},
    ],
  },
  {
    label: 'Сеть',
    href: s('setevoe-oborudovanie'),
    cols: [
      { title: 'Коммутаторы', href: s('setevoe-oborudovanie'), links: [
        { label: 'Для дата-центра', href: s('setevoe-oborudovanie', 'kommutatory-dlya-data-tsentra') },
        { label: 'Для офиса и кампуса', href: s('setevoe-oborudovanie', 'kommutatory-dlya-ofisa-i-kampusa') },
        { label: 'InfiniBand', href: s('setevoe-oborudovanie', 'kommutatory-infiniband') },
        { label: 'Fibre Channel для СХД', href: s('setevoe-oborudovanie', 'kommutatory-dlya-skhd') },
      ]},
      { title: 'Сетевая безопасность и доступ', links: [
        { label: 'Маршрутизаторы', href: s('setevoe-oborudovanie', 'marshrutizatory') },
        { label: 'Межсетевые экраны', href: s('setevoe-oborudovanie', 'mezhsetevye-ekrany') },
        { label: 'Беспроводные сети', href: s('setevoe-oborudovanie', 'besprovodnye-seti') },
      ]},
      { title: 'Адаптеры и оптика', links: [
        { label: 'Сетевые карты Ethernet', href: s('setevoe-oborudovanie', 'setevye-karty-ethernet') },
        { label: 'Адаптеры InfiniBand', href: s('setevoe-oborudovanie', 'adaptery-infiniband') },
        { label: 'Трансиверы', href: s('optika-i-kabeli', 'opticheskie-transivery') },
        { label: 'DAC и AOC', href: s('optika-i-kabeli', 'mednye-kabeli-dac') },
      ]},
    ],
  },
  {
    label: 'Комплектующие',
    href: s('komplektuyushchie'),
    cols: [
      { title: 'Комплектующие', href: s('komplektuyushchie'), links: [
        { label: 'Процессоры', href: s('komplektuyushchie', 'protsessory') },
        { label: 'Серверная память', href: s('komplektuyushchie', 'servernaya-pamyat') },
        { label: 'RAID-контроллеры', href: s('komplektuyushchie', 'raid-kontrollery') },
        { label: 'Адаптеры HBA', href: s('komplektuyushchie', 'adaptery-hba') },
        { label: 'Серверные платы', href: s('komplektuyushchie', 'servernye-platy') },
      ]},
      { title: 'ЗИП', href: s('zip'), links: [
        { label: 'Блоки питания', href: s('zip', 'bloki-pitaniya') },
        { label: 'Вентиляторы', href: s('zip', 'ventilyatory') },
        { label: 'Салазки для дисков', href: s('zip', 'salazki-dlya-diskov') },
        { label: 'Рельсы', href: s('zip', 'relsy-i-kabel-organayzery') },
        { label: 'Весь ЗИП', href: s('zip'), all: true },
      ]},
      { title: 'Ещё', links: [
        { label: 'Оптика и кабели', href: s('optika-i-kabeli') },
        { label: 'Электронные компоненты', href: s('elektronnye-komponenty') },
        { label: 'Стойки, ИБП, охлаждение', href: s('stoyki-pitanie-okhlazhdenie') },
        { label: 'Рабочие станции', href: s('rabochie-stantsii') },
      ]},
    ],
  },
  { label: 'Бренды', href: '/brands/' },
  {
    label: 'Решения',
    href: '/solutions/',
    cols: [
      { title: 'Решения по задачам', href: '/solutions/', links: [
        { label: 'Инфраструктура для ИИ и GPU', href: '/solutions/ai-gpu/' },
        { label: 'Виртуализация и частное облако', href: '/solutions/virtualization/' },
        { label: 'Серверы для 1С и СУБД', href: '/solutions/1c-dbms/' },
      ]},
      { title: '', links: [
        { label: 'Хранение и резервное копирование', href: '/solutions/storage-backup/' },
        { label: 'Сеть дата-центра', href: '/solutions/datacenter-network/' },
        { label: 'ЗИП для парка оборудования', href: '/solutions/spare-parts/' },
      ]},
    ],
  },
  { label: 'Услуги', href: '/services/' },
];

export const rightMenu: MenuItem[] = [
  { label: 'Госзаказчикам', href: '/government/' },
  {
    label: 'Покупателям',
    href: '/how-we-work/',
    cols: [
      { title: '', links: [
        { label: 'Как мы работаем', href: '/how-we-work/' },
        { label: 'Подлинность и документы', href: '/authenticity/' },
        { label: 'Доставка и оплата', href: '/delivery/' },
        { label: 'Гарантия и сервис', href: '/warranty/' },
        { label: 'Вопросы и ответы', href: '/faq/' },
        { label: 'О компании', href: '/about/' },
        { label: 'Контакты', href: '/contacts/' },
      ]},
    ],
  },
];

export const companyLinks = [
  { label: 'Как мы работаем', href: '/how-we-work/', icon: 'list' },
  { label: 'Подлинность и документы', href: '/authenticity/', icon: 'badge-check' },
  { label: 'Доставка и оплата', href: '/delivery/', icon: 'truck' },
  { label: 'Гарантия и сервис', href: '/warranty/', icon: 'shield-check' },
  { label: 'Вопросы и ответы', href: '/faq/', icon: 'circle-help' },
  { label: 'О компании', href: '/about/', icon: 'building-2' },
  { label: 'Контакты', href: '/contacts/', icon: 'map-pin' },
];
