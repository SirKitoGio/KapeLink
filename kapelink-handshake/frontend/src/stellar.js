import { isConnected, getPublicKey, signTransaction } from "@stellar/freighter-api";
import { Contract, Networks, Address, TransactionBuilder, rpc, Account } from "@stellar/stellar-sdk";

export const CONTRACT_ID = "CAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA1"; 
export const RPC_URL = "https://soroban-testnet.stellar.org";
export const NETWORK_PASSPHRASE = Networks.TESTNET;
export const USDC_ID = "CB64D3Y6Q3NQ5NQ5NQ5NQ5NQ5NQ5NQ5NQ5NQ5NQ5NQ5NQ5NQ5NQ5NQ5"; 

const server = new rpc.Server(RPC_URL);

export async function connectWallet() {
  if (await isConnected()) {
    const publicKey = await getPublicKey();
    return publicKey;
  }
  throw new Error("Freighter not connected");
}

async function getAccount(publicKey) {
  try {
    return await server.getAccount(publicKey);
  } catch (err) {
    throw new Error("Account not found. Please fund it via Friendbot.");
  }
}

export async function lockHandshake(payer, provider, amount, durationSeconds) {
  const account = await getAccount(payer);
  const contract = new Contract(CONTRACT_ID);
  const amountBigInt = BigInt(Math.floor(parseFloat(amount) * 10_000_000));

  const tx = new TransactionBuilder(account, {
    fee: "1000",
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(
      contract.call(
        "lock_handshake",
        new Address(payer).toScVal(),
        new Address(provider).toScVal(),
        new Address(USDC_ID).toScVal(),
        rpc.nativeToScVal(amountBigInt, { type: "i128" }),
        rpc.nativeToScVal(BigInt(durationSeconds), { type: "u64" })
      )
    )
    .setTimeout(30)
    .build();

  const signedTx = await signTransaction(tx.toXDR(), { network: "TESTNET" });
  return await server.sendTransaction(TransactionBuilder.fromXDR(signedTx, NETWORK_PASSPHRASE));
}

export async function claimStream(provider, uid) {
  const account = await getAccount(provider);
  const contract = new Contract(CONTRACT_ID);

  const tx = new TransactionBuilder(account, {
    fee: "1000",
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(
      contract.call(
        "claim_stream",
        new Address(provider).toScVal(),
        rpc.nativeToScVal(BigInt(uid), { type: "u64" })
      )
    )
    .setTimeout(30)
    .build();

  const signedTx = await signTransaction(tx.toXDR(), { network: "TESTNET" });
  return await server.sendTransaction(TransactionBuilder.fromXDR(signedTx, NETWORK_PASSPHRASE));
}

export async function togglePause(payer, uid) {
  const account = await getAccount(payer);
  const contract = new Contract(CONTRACT_ID);

  const tx = new TransactionBuilder(account, {
    fee: "1000",
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(
      contract.call(
        "toggle_pause",
        new Address(payer).toScVal(),
        rpc.nativeToScVal(BigInt(uid), { type: "u64" })
      )
    )
    .setTimeout(30)
    .build();

  const signedTx = await signTransaction(tx.toXDR(), { network: "TESTNET" });
  return await server.sendTransaction(TransactionBuilder.fromXDR(signedTx, NETWORK_PASSPHRASE));
}

export async function sendTip(payer, provider, amount) {
  const account = await getAccount(payer);
  const contract = new Contract(CONTRACT_ID);
  const amountBigInt = BigInt(Math.floor(parseFloat(amount) * 10_000_000));

  const tx = new TransactionBuilder(account, {
    fee: "1000",
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(
      contract.call(
        "send_tip",
        new Address(payer).toScVal(),
        new Address(provider).toScVal(),
        new Address(USDC_ID).toScVal(),
        rpc.nativeToScVal(amountBigInt, { type: "i128" })
      )
    )
    .setTimeout(30)
    .build();

  const signedTx = await signTransaction(tx.toXDR(), { network: "TESTNET" });
  return await server.sendTransaction(TransactionBuilder.fromXDR(signedTx, NETWORK_PASSPHRASE));
}

export async function getReputation(address) {
  try {
    const contract = new Contract(CONTRACT_ID);
    const dummySource = "GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF";
    const tx = new TransactionBuilder(new Account(dummySource, "0"), {
      fee: "100",
      networkPassphrase: NETWORK_PASSPHRASE,
    })
      .addOperation(
        contract.call("get_reputation", new Address(address).toScVal())
      )
      .build();

    const simulation = await server.simulateTransaction(tx);
    if (rpc.Api.isSimulationSuccess(simulation)) {
      return rpc.scValToNative(simulation.result.retval);
    }
  } catch (err) {
    console.warn("Reputation check failed (Contract probably not deployed)", err.message);
  }
  return 0;
}
