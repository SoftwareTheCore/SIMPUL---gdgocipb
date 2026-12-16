const locations = [
  { id: 1, name: 'Perpustakaan Andi Hakim Nasution', type: 'study_spot', address: 'Kampus IPB Dramaga', lat: -6.5605, lng: 106.7291, desc: 'Perpustakaan utama IPB untuk belajar mandiri, diskusi, dan penelitian.', short: 'Area belajar, Wi-Fi kampus, meja diskusi, akses listrik.' },
  { id: 2, name: 'Gedung Fakultas Pertanian', type: 'faculty', address: 'Fakultas Pertanian, IPB Dramaga', lat: -6.5588, lng: 106.7278, desc: 'Kompleks akademik Fakultas Pertanian IPB University.', short: 'Gedung fakultas, ruang kelas, area diskusi.' },
  { id: 3, name: 'Gedung Fakultas Teknologi Pertanian', type: 'faculty', address: 'Fakultas Teknologi Pertanian, IPB Dramaga', lat: -6.5574, lng: 106.7301, desc: 'Kompleks akademik Fakultas Teknologi Pertanian IPB University.', short: 'Gedung fakultas, laboratorium, ruang kelas.' },
  { id: 4, name: 'Gedung FMIPA IPB', type: 'faculty', address: 'FMIPA, IPB Dramaga', lat: -6.5569, lng: 106.7268, desc: 'Kompleks akademik Fakultas Matematika dan Ilmu Pengetahuan Alam.', short: 'Gedung fakultas, laboratorium, ruang kuliah.' },
  { id: 5, name: 'Gedung FEM IPB', type: 'faculty', address: 'Fakultas Ekonomi dan Manajemen, IPB Dramaga', lat: -6.5612, lng: 106.7325, desc: 'Kompleks akademik Fakultas Ekonomi dan Manajemen.', short: 'Gedung fakultas, ruang kelas, area diskusi.' },
  { id: 6, name: 'Gedung CCR IPB', type: 'meeting_room', address: 'Kawasan Commons, IPB Dramaga', lat: -6.5597, lng: 106.7298, desc: 'Ruang pertemuan dan kolaborasi untuk rapat organisasi serta kerja kelompok.', short: 'Ruang rapat, Wi-Fi kampus, whiteboard, stopkontak.' },
  { id: 7, name: 'Auditorium Toyib Hadiwijaya', type: 'event_venue', address: 'Kampus IPB Dramaga', lat: -6.5581, lng: 106.7271, desc: 'Venue utama untuk seminar, upacara, konferensi, dan acara organisasi.', short: 'Auditorium, kursi besar, proyektor, Wi-Fi kampus.' },
  { id: 8, name: 'Graha Widya Wisuda', type: 'event_venue', address: 'Kampus IPB Dramaga', lat: -6.5578, lng: 106.7341, desc: 'Gedung serbaguna untuk wisuda, acara organisasi, dan kegiatan kampus skala besar.', short: 'Aula besar, panggung, kapasitas besar, akses transportasi.' },
  { id: 9, name: 'Kantin Fakultas Pertanian', type: 'canteen', address: 'Sekitar Fakultas Pertanian, IPB Dramaga', lat: -6.5590, lng: 106.7285, desc: 'Kantin kampus untuk makan, nongkrong, dan diskusi informal.', short: 'Makanan dan minuman, tempat duduk, Wi-Fi terbatas.' },
  { id: 10, name: 'Kantin Fakultas Ekonomi dan Manajemen', type: 'canteen', address: 'Sekitar FEM IPB, Dramaga', lat: -6.5614, lng: 106.7321, desc: 'Kantin di kawasan FEM untuk istirahat dan pertemuan kelompok kecil.', short: 'Makanan, tempat duduk, area terbuka.' },
  { id: 11, name: 'Gerbang Utama IPB Dramaga', type: 'transport', address: 'Gerbang utama Kampus IPB Dramaga', lat: -6.5632, lng: 106.7217, desc: 'Gerbang utama kampus dan titik akses kendaraan serta transportasi umum.', short: 'Gerbang utama, parkir, akses angkutan kampus.' },
  { id: 12, name: 'Halte IPB Dramaga', type: 'transport', address: 'Area transportasi Kampus IPB Dramaga', lat: -6.5621, lng: 106.7248, desc: 'Halte atau titik transit untuk mobilitas mahasiswa di dalam kampus.', short: 'Tempat tunggu, akses jalan kampus, transportasi internal.' },
  { id: 13, name: 'Area Parkir Gymnasium IPB', type: 'transport', address: 'Sekitar Gymnasium IPB Dramaga', lat: -6.5548, lng: 106.7258, desc: 'Area parkir dan akses menuju fasilitas olahraga serta pertemuan kampus.', short: 'Parkir kendaraan, jalur pejalan kaki.' },
  { id: 14, name: 'Gymnasium IPB', type: 'study_spot', address: 'Kawasan fasilitas olahraga IPB Dramaga', lat: -6.5542, lng: 106.7264, desc: 'Fasilitas olahraga kampus dengan area kumpul dan kegiatan komunitas.', short: 'Lapangan olahraga, ruang aktivitas, area parkir.' }
];

const demoRatings = locations.map((_, index) => ([
  index % 5 === 0 ? 5 : 4,
  index % 4 === 0 ? 5 : 4,
  index % 3 === 0 ? 5 : 4
]));

module.exports = { locations, demoRatings };
