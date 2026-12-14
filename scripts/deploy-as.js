// Deploy ProjectRegistry dengan akun mana pun dari mnemonic publik Hardhat.
// Pemakaian:
//   npx hardhat run scripts/deploy-as.js --network localhost                  -> akun default (index 0)
//   DEPLOY_ACCOUNT=1 npx hardhat run scripts/deploy-as.js --network localhost -> akun #1
//   DEPLOY_ACCOUNT=0x709...C8 npx hardhat run ...                     -> alamat tertentu
import { network } from "hardhat";

const { ethers } = await network.create();

// Mnemonic publik standar Hardhat/Remix VM — bukan rahasia, aman untuk dev.
const MNEMONIC = "test test test test test test test test test test test junk";

// Pilih akun lewat env var DEPLOY_ACCOUNT (index angka atau alamat 0x...)
const target = process.env.DEPLOY_ACCOUNT || "0";

// Resolve: index angka -> derive alamat dari mnemonic; selain itu -> pakai sebagai alamat
let signerAddress;
if (/^\d+$/.test(target)) {
  const wallet = ethers.HDNodeWallet.fromMnemonic(
    ethers.Mnemonic.fromPhrase(MNEMONIC),
    `m/44'/60'/0'/0/${Number(target)}`
  );
  signerAddress = wallet.address; // sudah checksum benar
} else {
  signerAddress = target;
}

const signer = await ethers.getSigner(signerAddress);
console.log("Deployer:", await signer.getAddress());

const registry = await ethers.deployContract("ProjectRegistry", [], { signer });
await registry.waitForDeployment();

console.log("Alamat kontrak:", await registry.getAddress());
console.log("owner()       :", await registry.owner());
