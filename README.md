![smart-lpju-iot](preview.png)

# LPJU-IOT

LPJU-IOT adalah sistem monitoring dan kontrol perangkat LPJU (Lampu Penerangan Jalan Umum) berbasis ESP32 dan WhatsApp Gateway yang dirancang untuk mendukung pengelolaan perangkat secara jarak jauh melalui jaringan internet.

Sistem ini menggunakan arsitektur gateway berbasis HTTP REST API dengan Redis sebagai media penyimpanan state dan command queue. Setiap node ESP32 secara periodik mengirimkan data telemetry ke server, kemudian menerima command yang dikirimkan melalui WhatsApp.

## Fitur Utama

- Monitoring status perangkat LPJU secara realtime
- Kontrol ON/OFF perangkat melalui WhatsApp
- Sistem mode operasi:

  - SCHEDULE
  - MANUAL

- Pengaturan jadwal ON/OFF perangkat dari WhatsApp
- Restart perangkat ESP32 melalui command
- Monitoring telemetry perangkat:

  - Tegangan
  - Arus
  - Daya
  - Energi
  - RSSI WiFi
  - Heap memory
  - Uptime

- Monitoring status lampu slave
- Integrasi lokasi perangkat menggunakan Google Maps
- Redis sebagai source of truth state perangkat
- Persistent WhatsApp session
- Docker deployment support
- Multi-device architecture

## Arsitektur Sistem

```text
WhatsApp
    ↓
Node.js REST API
    ↓
    ↓ Protokol HTTP
    ↓
ESP32 Gateway
    ↓
    ↓ UART
    ↓
ESO01 Master
    ↓
    ↓ Protokol ESP NOW
    ↓
Slave Device / Relay
```

## Cara Kerja Sistem

1. ESP32 mengirimkan data telemetry ke server secara periodik melalui HTTP POST.
2. Server menyimpan state perangkat ke Redis.
3. WhatsApp digunakan sebagai media kontrol dan monitoring perangkat.
4. Command dari WhatsApp disimpan sementara di Redis.
5. ESP32 melakukan polling command ke server.
6. Jika terdapat command, ESP32 akan mengeksekusi command tersebut lalu mengirimkan state terbaru kembali ke server.
7. Command yang didapatkan oleh ESP32 akan diteruskan ke master melalui UART dan master akan mengirimkan ke slave menggunakan protokol ESP NOW.

## Struktur Direktori

```text
LPJU-IOT/
│
├── sketch/
│ └── Direktori wiring, diagram, dan desain hardware
│
├── firmware/
│ └── Direktori firmware ESP32 (.ino)
│
├── server/
│ └── Direktori backend WhatsApp server dan REST API
│
├── docs/
│ └── Dokumentasi sistem
│
└── README.md
```

## Teknologi

### Backend

- Node.js
- Express.js
- Redis
- Baileys WhatsApp Library

### Embedded System

- ESP32 DevKit V1 (Gateway)
- ESP01 (Master dan Slave)
- WiFiManager
- ArduinoJson
- ESPNOW Protocol

### Deployment

- Docker
- Docker Compose

## Contoh Command WhatsApp

```text
/status LPJU01
/on LPJU01
/off LPJU01
/set_mode LPJU01 MANUAL
/set_mode LPJU01 SCHEDULE
/set_schedule LPJU01 --ON 17:00:00 --OFF 05:30:00
/restart LPJU01
/devices
```

## Mode Operasi

### SCHEDULE

Perangkat mengikuti jadwal RTC yang tersimpan pada ESP32 dan dapat otomatis berdasarkan kontrol yang telah ditentukan melalui command WhatsApp.

### MANUAL

Perangkat dikontrol secara langsung melalui command WhatsApp dan mengabaikan jadwal RTC.

## Keamanan Sistem

- Validasi API Key untuk komunikasi ESP32
- Whitelist nomor WhatsApp
- Session WhatsApp persistent
- Isolasi network menggunakan Docker
- Redis sebagai centralized state management

## Tujuan Pengembangan

Sistem ini dirancang untuk:

- Monitoring LPJU berbasis IoT
- Kontrol perangkat jarak jauh
- Efisiensi operasional lapangan
- Pengurangan maintenance manual
- Implementasi smart street lighting system

## Lisensi

Project ini dikembangkan untuk kebutuhan pembelajaran, penelitian, dan pengembangan sistem IoT berbasis LPJU.
