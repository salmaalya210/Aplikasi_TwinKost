const fotoKamarLt1 = require('../../assets/foto_kamar_lt1.jpg');
const fotoKamarLt2 = require('../../assets/foto_kamar_lt2.jpg');
const fotoHalamanJemur = require('../../assets/foto_halaman_jemur.jpg');
const fotoParkiran = require('../../assets/foto_parkiran.jpg');

export const ROOMS = [
  // LANTAI 1
  {
    id: 'L1-01', floor: 1, number: '01',
    name: 'Kamar 01 - Lantai 1',
    price: 600000,
    available: true,
    images: [fotoKamarLt1, fotoHalamanJemur, fotoParkiran],
    facilities: ['Kasur Berpan', 'Meja Berongga', 'Kamar Mandi Dalam', 'Dapur Bersama', 'Kulkas Bersama', 'Air', 'WiFi'],
    note: 'Token listrik bayar sendiri',
    description: 'Kamar nyaman di lantai 1 dengan akses mudah ke parkiran dan teras halaman jemuran. Kamar luas dan terang.',
  },
  {
    id: 'L1-02', floor: 1, number: '02',
    name: 'Kamar 02 - Lantai 1',
    price: 600000, available: true,
    images: [fotoKamarLt1, fotoHalamanJemur, fotoParkiran],
    facilities: ['Kasur Berpan', 'Meja Berongga', 'Kamar Mandi Dalam', 'Dapur Bersama', 'Kulkas Bersama', 'Air', 'WiFi'],
    note: 'Token listrik bayar sendiri',
    description: 'Kamar sejuk lantai 1, dekat teras dan area jemuran bersama.',
  },
  {
    id: 'L1-03', floor: 1, number: '03',
    name: 'Kamar 03 - Lantai 1',
    price: 600000, available: false,
    images: [fotoKamarLt1, fotoHalamanJemur],
    facilities: ['Kasur Berpan', 'Meja Berongga', 'Kamar Mandi Dalam', 'Dapur Bersama', 'Kulkas Bersama', 'Air', 'WiFi'],
    note: 'Token listrik bayar sendiri',
    description: 'Kamar sudut lantai 1 dengan jendela besar dan sirkulasi udara bagus.',
  },
  {
    id: 'L1-04', floor: 1, number: '04',
    name: 'Kamar 04 - Lantai 1',
    price: 600000, available: true,
    images: [fotoKamarLt1, fotoParkiran],
    facilities: ['Kasur Berpan', 'Meja Berongga', 'Kamar Mandi Dalam', 'Dapur Bersama', 'Kulkas Bersama', 'Air', 'WiFi'],
    note: 'Token listrik bayar sendiri',
    description: 'Kamar strategis lantai 1, dekat parkiran motor yang luas.',
  },
  {
    id: 'L1-05', floor: 1, number: '05',
    name: 'Kamar 05 - Lantai 1',
    price: 600000, available: true,
    images: [fotoKamarLt1, fotoHalamanJemur],
    facilities: ['Kasur Berpan', 'Meja Berongga', 'Kamar Mandi Dalam', 'Dapur Bersama', 'Kulkas Bersama', 'Air', 'WiFi'],
    note: 'Token listrik bayar sendiri',
    description: 'Kamar luas dan bersih lantai 1 dengan view ke area jemuran dan halaman.',
  },
  // LANTAI 2
  {
    id: 'L2-01', floor: 2, number: '01',
    name: 'Kamar 01 - Lantai 2',
    price: 600000, available: true,
    images: [fotoKamarLt2, fotoHalamanJemur, fotoParkiran],
    facilities: ['Kasur Berpan', 'Meja Berongga', 'Kamar Mandi Dalam', 'Dapur Bersama', 'Kulkas Bersama', 'Air', 'WiFi'],
    note: 'Token listrik bayar sendiri',
    description: 'Kamar di lantai 2 dengan view lebih tinggi, lebih privat dan tenang, angin sepoi-sepoi.',
  },
  {
    id: 'L2-02', floor: 2, number: '02',
    name: 'Kamar 02 - Lantai 2',
    price: 600000, available: true,
    images: [fotoKamarLt2, fotoHalamanJemur],
    facilities: ['Kasur Berpan', 'Meja Berongga', 'Kamar Mandi Dalam', 'Dapur Bersama', 'Kulkas Bersama', 'Air', 'WiFi'],
    note: 'Token listrik bayar sendiri',
    description: 'Kamar premium lantai 2, lebih sepi dan nyaman untuk belajar & bekerja.',
  },
  {
    id: 'L2-03', floor: 2, number: '03',
    name: 'Kamar 03 - Lantai 2',
    price: 600000, available: false,
    images: [fotoKamarLt2, fotoHalamanJemur],
    facilities: ['Kasur Berpan', 'Meja Berongga', 'Kamar Mandi Dalam', 'Dapur Bersama', 'Kulkas Bersama', 'Air', 'WiFi'],
    note: 'Token listrik bayar sendiri',
    description: 'Kamar favorit lantai 2 dengan pencahayaan alami terbaik di pagi hari.',
  },
  {
    id: 'L2-04', floor: 2, number: '04',
    name: 'Kamar 04 - Lantai 2',
    price: 600000, available: true,
    images: [fotoKamarLt2, fotoParkiran],
    facilities: ['Kasur Berpan', 'Meja Berongga', 'Kamar Mandi Dalam', 'Dapur Bersama', 'Kulkas Bersama', 'Air', 'WiFi'],
    note: 'Token listrik bayar sendiri',
    description: 'Kamar lantai 2 di ujung koridor, paling tenang dan bisa menikmati langit dari jendela.',
  },
  {
    id: 'L2-05', floor: 2, number: '05',
    name: 'Kamar 05 - Lantai 2',
    price: 600000, available: true,
    images: [fotoKamarLt2, fotoHalamanJemur],
    facilities: ['Kasur Berpan', 'Meja Berongga', 'Kamar Mandi Dalam', 'Dapur Bersama', 'Kulkas Bersama', 'Air', 'WiFi'],
    note: 'Token listrik bayar sendiri',
    description: 'Kamar lantai 2 yang lapang, dekat koridor jemuran baju lantai atas.',
  },
];

export const FACILITY_ICONS = {
  'Kasur Berpan':       '🛏️',
  'Meja Berongga':      '🪑',
  'Kamar Mandi Dalam':  '🚿',
  'Dapur Bersama':      '🍳',
  'Kulkas Bersama':     '❄️',
  'Air':                '💧',
  'WiFi':               '📶',
};

export const KOST_INFO = {
  name:        'Twin Kost',
  address:     'Dekat UIN Raden Mas Said Surakarta, Jl. Pandawa, Pucangan, Kartasura, Sukoharjo',
  phone:       '+62 821-2879-8096',
  email:       'twinkost.surakarta@gmail.com',
  whatsapp:    '+62 821-2879-8096',
  lat:         -7.5617906,
  lng:         110.7366974,
  mapUrl:      "https://www.google.com/maps/place/7%C2%B033'42.5%22S+110%C2%B044'12.1%22E/@-7.5617906,110.7341225,790m/data=!3m2!1e3!4b1!4m4!3m3!8m2!3d-7.5617906!4d110.7366974?hl=id&entry=ttu&g_ep=EgoyMDI2MDYxMC4wIKXMDSoASAFQAw%3D%3D",
  qrisImage:   require('../../assets/qris_payment.jpg'),
  bankName:    'BRI',
  bankAccount: '1234-5678-9012',
  bankHolder:  'Ibu Win',
};