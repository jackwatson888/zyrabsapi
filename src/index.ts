import axios from "axios";

export class BlockStream {
  private client_id = '';
  private client_secret = '';
  private access_token = '';
  private token_created = new Date();

  constructor(client_id: string, client_secret: string) {
    this.client_id = client_id;
    this.client_secret = client_secret;
  }

  private async _login() {
    if (this.access_token.length > 0 && 
      Math.abs((new Date()).getTime() - this.token_created.getTime()) < 4 * 60 * 1000)
      return true;

    try {
      const res = await axios.post('https://login.blockstream.com/realms/blockstream-public/protocol/openid-connect/token', {
        client_id: this.client_id,
        client_secret: this.client_secret,
        grant_type: 'client_credentials',
        scope: 'openid',
      }, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      });

      const { access_token } = res.data;
      this.access_token = access_token;
      this.token_created = new Date();
    }
    catch (e: any) {
      console.log(`[BlockStream] _login failed: `, e?.message || e);
    }
    return false;
  }

  async getTxsByAddr(addr: string) {
    let ret = await this._getTxsByAddr_btcscan(addr);
    if (!ret) {
      ret = await this._getTxsByAddr_blockstream(addr);
    }

    return ret;
  }

  private async _getTxsByAddr_btcscan(addr: string) {
    try {
      const url = `https://btcscan.org/api/address/${addr}/txs`;
      
      const res = await axios.get(url, { timeout: 10000 });

      return res.data;
    } catch (error) {}
    return null;
  }

  private async _getTxsByAddr_blockstream(addr: string) {
    try {
      await this._login();
      const url = `https://enterprise.blockstream.info/api/address/${addr}/txs`;
      
      const res = await axios.get(url, { 
        headers: {
          'Authorization': `Bearer ${this.access_token}`
        },
        timeout: 10000 
      });

      return res.data;
    } catch (e: any) {
      console.log(`[BlockStream] _getTxsByAddr_blockstream failed: `, e?.message || e);
    }
    return null;
  }

  async getUtxoByAddr(addr: string) {
    let ret = await this._getUtxoByAddr_btcscan(addr);
    if (!ret) {
      ret = await this._getUtxoByAddr_blockstream(addr);
    }

    return ret;
  }

  private async _getUtxoByAddr_btcscan(addr: string) {
    try {
      const url = `https://btcscan.org/api/address/${addr}/utxo`;
      
      const res = await axios.get(url, { timeout: 10000 });

      return res.data;
    } catch (error) {}
    return null;
  }

  private async _getUtxoByAddr_blockstream(addr: string) {
    try {
      await this._login();
      const url = `https://enterprise.blockstream.info/api/address/${addr}/utxo`;
      
      const res = await axios.get(url, { 
        headers: {
          'Authorization': `Bearer ${this.access_token}`
        },
        timeout: 10000 
      });

      return res.data;
    } catch (e: any) {
      console.log(`[BlockStream] _getUtxoByAddr_blockstream failed: `, e?.message || e);
    }
    return null;
  }
}