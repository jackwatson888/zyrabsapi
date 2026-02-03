# BlockStream Class
Blockstream API for checking BTC transactions

## Installation

To install the BlockStream class via npm, run the following command:

```bash
npm install zyrabsapi
```

## Usage

```ts
import { BlockStream } from "zyrabsapi";

const bs = new BlockStream('CLIENT_ID', 'CLIENT_SECRET');

bs.getTxsByAddr('btc-addr').then(ret => console.log('Transactions => ', ret));
bs.getUtxoByAddr('btc-addr').then(ret => console.log('UTXO => ', ret));
```