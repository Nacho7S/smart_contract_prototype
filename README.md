# Project Registry DApp — IF219 Tugas 7

Aplikasi decentralized (dApp) sederhana untuk registri proyek on-chain dengan
sistem role **owner** dan **reviewer**, dibangun dengan Solidity, Hardhat 3,
dan ethers.js v6. Semua berjalan **100% lokal & gratis** — tanpa testnet,
tanpa faucet, tanpa ETH asli.

## Fitur

- **Smart contract** `ProjectRegistry.sol` (Solidity ^0.8.20)
  - Enum status: `Draft`, `Submitted`, `Approved`, `Rejected`
  - `addProject(title, metadataHash)` — hanya owner
  - `addReviewer / removeReviewer(address)` — hanya owner
  - `updateStatus(id, newStatus)` — hanya reviewer/owner, dengan validasi
    state transition (proyek yang sudah `Approved` tidak bisa diubah)
  - Event: `ProjectCreated`, `StatusUpdated`, `ReviewerChanged`
- **Frontend** (`index.html`) tanpa framework — HTML + CSS + ethers.js
  - Deteksi role otomatis (`owner()` / `isReviewer()`) dan menyembunyikan
    panel yang tidak bisa digunakan akun yang terhubung
  - Tambah proyek, kelola reviewer, update status
  - Tabel daftar proyek dengan badge status berwarna
  - Mode read-only: daftar proyek & Project Count tetap tampil tanpa wallet
- **Hardhat local node** sebagai pengganti Remix VM ("headless Remix VM"):
  chainId 31337, 20 akun ber-EETH, auto-mining, gratis

## Struktur Proyek

```
local-node/
├── contracts/
│   └── ProjectRegistry.sol      # smart contract
├── scripts/
│   ├── deploy.js                # deploy default (akun #0)
│   ├── deploy-as.js             # deploy sebagai akun mana pun (DEPLOY_ACCOUNT)
│   └── export-abi.js            # ekspor ABI + alamat deploy → client/abi.js
├── client/                      # frontend dApp (statis, tanpa build tool)
│   ├── index.html               # halaman utama
│   ├── abi.js                   # AUTO-GENERATED oleh export-abi.js
│   └── ethers.umd.min.js        # ethers.js v6 lokal (tanpa CDN/internet)
├── hardhat.config.js            # Hardhat 3 (ESM), network localhost
├── package.json
├── README.md
└── .gitignore
```

## Prasyarat

- Node.js ≥ 20 (diuji dengan v24)
- Browser Chromium (Brave/Chrome) + ekstensi MetaMask

## Cara Menjalankan

Semua perintah di bawah pakai **npm scripts** (sudah didefinisikan di
`package.json`) — jalankan dari folder `local-node/`.

| Perintah | Equivalent manual | Fungsi |
|---|---|---|
| `npm run setup` | `npm install && npx hardhat compile` | Install dependensi + compile (sekali saja) |
| `npm run node` | `npx hardhat node` | Jalankan local node (terminal 1) |
| `npm run deploy` | `npx hardhat run scripts/deploy.js --network localhost` | Deploy kontrak (terminal 2) |
| `npm run deploy:as` | `npx hardhat run scripts/deploy-as.js --network localhost` | Deploy sebagai akun lain (pakai `DEPLOY_ACCOUNT`) |
| `npm run abi` | `node scripts/export-abi.js` | Ekspor ABI + alamat → `client/abi.js` |
| `npm run client` | `node scripts/serve.js` | Serve frontend di port 8090 (Node, tanpa Python) |

### 2. Jalankan local node (terminal 1)

```bash
npm run node
```

Node berjalan di `http://127.0.0.1:8545`, chainId **31337**, dengan 20 akun
bersaldo 10.000 ETH (mnemonic publik standar Hardhat — aman untuk dev).

> ⚠️ Setiap restart node = state chain hilang total. Selalu deploy ulang
> setelah restart (langkah 3).

### 3. Deploy kontrak (terminal 2)

```bash
npm run deploy
```

Alamat default (deploy pertama oleh akun #0): `0x5FbDB2315678afecb367f032d93F642f64180aa3`

### 4. Ekspor ABI + alamat ke frontend

```bash
npm run abi
```

### 5. Jalankan web server & buka dApp (terminal 2)

```bash
npm run client
# buka http://localhost:8090 di Brave/Chrome
```

Server statis tanpa dependensi (`scripts/serve.js`, murni Node.js). Port bisa
diganti: `node scripts/serve.js 3000` atau `PORT=3000 npm run client`.
Alternatif tanpa Python: ekstensi **Live Server** di VS Code/VSCodium, atau
`npx serve client`.

> Jalankan server **dari folder `client/`** (yang berisi `index.html`), kalau
> tidak file yang tersaji salah dan muncul error "could not decode result data".

### 6. Hubungkan MetaMask

1. Tambahkan network: RPC `http://127.0.0.1:8545`, Chain ID `31337`, symbol `ETH`
   (nama bebas — peringatan "network name may not match chain ID" itu normal)
2. Import akun private key dari output `npx hardhat node` (gunakan **akun #0**
   sebagai owner untuk mulai)
3. Klik **Connect Wallet** di dApp → role terdeteksi otomatis

## Deploy sebagai akun lain (opsional, untuk demo role)

`npm run deploy:as`.deploy kontrak yang sama tapi **ditandatangani oleh akun
lain** dari 20 akun Hardhat — sehingga `owner()` kontrak baru = akun tersebut,
dan dApp otomatis mendeteksinya sebagai OWNER.

### Cara pakai

Variabel environment `DEPLOY_ACCOUNT` menentukan deployer:

- **Index akun** (0–19): `DEPLOY_ACCOUNT=1` → akun #1 dari mnemonic publik Hardhat
- **Alamat lengkap** (harus salah satu dari 20 akun node): `DEPLOY_ACCOUNT=0x3C44...`
- Tanpa `DEPLOY_ACCOUNT` → default akun #0 (sama seperti `npm run deploy`)

### Langkah menguji (contoh: deploy sebagai akun #2)

```bash
# 1. Pastikan local node sudah jalan (terminal 1: npm run node)

# 2. Deploy sebagai akun #2
DEPLOY_ACCOUNT=2 npm run deploy:as
```

Output yang diharapkan:

```
Deployer: 0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC
Alamat kontrak: 0x663F3ad617193148711d28f5334eE4Ed07016602
owner()       : 0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC
```

Perhatikan `owner()` = alamat deployer — bukti constructor berjalan dengan
`msg.sender` akun tersebut.

```bash
# 3. Arahkan frontend ke kontrak baru (copy "Alamat kontrak" dari output di atas)
DEPLOY_ADDRESS=0x663F3ad617193148711d28f5334eE4Ed07016602 npm run abi

# 4. Hard-refresh dApp (Ctrl+Shift+R) lalu Connect Wallet dengan akun #2
#    (import private key akun #2 dari output `npm run node`)
```

Hasil di dApp: header menunjukkan alamat kontrak baru, dan **Role: OWNER** —
panel owner muncul karena `owner()` dibaca langsung dari chain.

> Catatan:
> - Setiap deploy menghasilkan **alamat berbeda** (deployer/nonce berbeda),
>   tidak selalu `0x5FbDB...aa3` seperti deploy pertama akun #0.
> - Kontrak lama tetap hidup di alamatnya masing-masing; state tiap kontrak
>   independen. Restart node (`Ctrl+C` lalu `npm run node`) menghapus semua.
> - Di Windows PowerShell, set env var dengan: `$env:DEPLOY_ACCOUNT=2; npm run deploy:as`
> - Di CMD: `set DEPLOY_ACCOUNT=2 && npm run deploy:as`

## Skenario Uji (untuk demo/laporan)

| Langkah | Akun | Aksi | Hasil yang diharapkan |
|---|---|---|---|
| 1 | #0 (owner) | Tambah proyek | Proyek muncul di tabel, status `Submitted`/`Draft` |
| 2 | #0 (owner) | Add Reviewer akun #1 | `isReviewer(#1) = true` |
| 3 | #1 (reviewer) | Update Status → Approved | Badge berubah hijau; panel owner tersembunyi |
| 4 | #1 | Coba ubah proyek yang sudah Approved | Revert: "Cannot change approved project" |
| 5 | #2 (bukan reviewer) | Connect | Role "bukan reviewer", panel update status tersembunyi |

## Catatan Teknis

- **Hardhat 3** bersifat ESM-only (`"type": "module"` di package.json);
  script deploy memakai `network.create()` dari `hardhat/config`.
- Alamat kontrak deterministik: `keccak256(RLP(deployer, nonce))[12:]` —
  deploy pertama akun #0 selalu menghasilkan `0x5FbDB...aa3`; deploy oleh
  akun/nonce lain menghasilkan alamat berbeda.
- Semua read (daftar proyek, deteksi role) lewat RPC langsung ke node,
  sehingga tetap jalan tanpa MetaMask; MetaMask hanya dipakai menandatangani
  transaksi.
- `abi.js` adalah file auto-generated (`scripts/export-abi.js`) — jangan
  diedit manual.

## Lisensi

MIT — tugas kuliah IF219 (Teknik Blokchain / Blockchain).
