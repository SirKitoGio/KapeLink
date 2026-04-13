#![no_std]
use soroban_sdk::{contract, contractimpl, contracttype, symbol_short, Address, Env, token};

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub enum HandshakeStatus {
    Active = 0,
    Paused = 1,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Handshake {
    pub payer: Address,
    pub provider: Address,
    pub amount: i128,
    pub released_amount: i128,
    pub token: Address,
    pub start_time: u64,
    pub end_time: u64,
    pub last_claim: u64,
    pub status: HandshakeStatus,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub enum DataKey {
    Handshake(u64), // UID
    Counter,
    Reputation(Address),
}

#[contract]
pub struct KapeLinkContract;

#[contractimpl]
impl KapeLinkContract {
    /// Payer initiates a handshake/stream. 
    /// If duration is 0, it acts as a standard escrow (released on completion).
    /// If duration > 0, it streams funds linearly from start to end.
    pub fn lock_handshake(
        env: Env,
        payer: Address,
        provider: Address,
        token: Address,
        amount: i128,
        duration: u64,
    ) -> u64 {
        payer.require_auth();

        let mut uid: u64 = env.storage().persistent().get(&DataKey::Counter).unwrap_or(0);
        uid += 1;
        env.storage().persistent().set(&DataKey::Counter, &uid);

        let token_client = token::Client::new(&env, &token);
        token_client.transfer(&payer, &env.current_contract_address(), &amount);

        let now = env.ledger().timestamp();
        let handshake = Handshake {
            payer: payer.clone(),
            provider: provider.clone(),
            amount,
            released_amount: 0,
            token,
            start_time: now,
            end_time: now + duration,
            last_claim: now,
            status: HandshakeStatus::Active,
        };

        env.storage().persistent().set(&DataKey::Handshake(uid), &handshake);

        env.events().publish(
            (symbol_short!("HS_INIT"), uid, payer, provider),
            amount,
        );

        uid
    }

    /// Provider claims available streamed funds.
    pub fn claim_stream(env: Env, provider: Address, uid: u64) {
        provider.require_auth();

        let key = DataKey::Handshake(uid);
        let mut handshake: Handshake = env.storage().persistent().get(&key).expect("No handshake found");

        if provider != handshake.provider {
            panic!("Only provider can claim");
        }

        if handshake.status != HandshakeStatus::Active {
            panic!("Stream is not active");
        }

        let claimable = Self::calculate_claimable(&env, &handshake);
        if claimable <= 0 {
            panic!("Nothing to claim yet");
        }

        let token_client = token::Client::new(&env, &handshake.token);
        token_client.transfer(&env.current_contract_address(), &provider, &claimable);

        handshake.released_amount += claimable;
        handshake.last_claim = env.ledger().timestamp();
        
        if handshake.released_amount >= handshake.amount {
            env.storage().persistent().remove(&key);
        } else {
            env.storage().persistent().set(&key, &handshake);
        }

        env.events().publish(
            (symbol_short!("HS_CLAIM"), uid, provider),
            claimable,
        );
    }

    /// Payer pauses/resumes the stream.
    pub fn toggle_pause(env: Env, payer: Address, uid: u64) {
        payer.require_auth();

        let key = DataKey::Handshake(uid);
        let mut handshake: Handshake = env.storage().persistent().get(&key).expect("No handshake found");

        if payer != handshake.payer {
            panic!("Only payer can toggle pause");
        }

        handshake.status = match handshake.status {
            HandshakeStatus::Active => HandshakeStatus::Paused,
            HandshakeStatus::Paused => HandshakeStatus::Active,
        };

        env.storage().persistent().set(&key, &handshake);
    }

    /// Payer triggers full release (useful for escrow or finishing a stream early).
    pub fn complete_handshake(env: Env, payer: Address, uid: u64) {
        payer.require_auth();

        let key = DataKey::Handshake(uid);
        let handshake: Handshake = env.storage().persistent().get(&key).expect("No handshake found");

        if payer != handshake.payer {
            panic!("Only payer can complete");
        }

        let remaining = handshake.amount - handshake.released_amount;
        let token_client = token::Client::new(&env, &handshake.token);
        token_client.transfer(&env.current_contract_address(), &handshake.provider, &remaining);

        Self::increment_reputation(&env, &handshake.payer);
        Self::increment_reputation(&env, &handshake.provider);

        env.storage().persistent().remove(&key);

        env.events().publish(
            (symbol_short!("HS_SETTL"), uid, handshake.payer, handshake.provider),
            remaining,
        );
    }

    /// Payer sends an instant tip to a provider.
    pub fn send_tip(env: Env, payer: Address, provider: Address, token: Address, amount: i128) {
        payer.require_auth();

        let token_client = token::Client::new(&env, &token);
        token_client.transfer(&payer, &provider, &amount);

        env.events().publish(
            (symbol_short!("HS_TIP"), payer, provider),
            amount,
        );
    }

    /// Provider or Payer can refund REMAINING funds (respects already streamed amount).
    /// If duration was 0, it acts as a full refund.
    pub fn refund_handshake(env: Env, caller: Address, uid: u64) {
        caller.require_auth();

        let key = DataKey::Handshake(uid);
        let handshake: Handshake = env.storage().persistent().get(&key).expect("No handshake found");

        if caller != handshake.payer && caller != handshake.provider {
            panic!("Unauthorized");
        }

        // If Payer is calling, they must wait for expiry OR the stream must be paused/unstarted?
        // Actually, let's keep it simple: Provider can refund anytime. Payer can refund after expiry.
        if caller == handshake.payer && env.ledger().timestamp() < handshake.end_time {
            panic!("Payer must wait for expiry to refund");
        }

        let remaining = handshake.amount - handshake.released_amount;
        let token_client = token::Client::new(&env, &handshake.token);
        token_client.transfer(&env.current_contract_address(), &handshake.payer, &remaining);

        env.storage().persistent().remove(&key);

        env.events().publish(
            (symbol_short!("HS_REFUND"), uid, handshake.payer, handshake.provider),
            remaining,
        );
    }

    pub fn get_handshake(env: Env, uid: u64) -> Option<Handshake> {
        env.storage().persistent().get(&DataKey::Handshake(uid))
    }

    pub fn get_reputation(env: Env, address: Address) -> u32 {
        env.storage().persistent().get(&DataKey::Reputation(address)).unwrap_or(0)
    }

    fn calculate_claimable(env: &Env, handshake: &Handshake) -> i128 {
        if handshake.end_time <= handshake.start_time {
            return 0; // Escrow mode, no streaming
        }

        let now = env.ledger().timestamp();
        if now <= handshake.last_claim {
            return 0;
        }

        let total_duration = (handshake.end_time - handshake.start_time) as i128;
        let elapsed_since_start = (core::cmp::min(now, handshake.end_time) - handshake.start_time) as i128;
        
        let total_to_release = (handshake.amount * elapsed_since_start) / total_duration;
        total_to_release - handshake.released_amount
    }

    fn increment_reputation(env: &Env, address: &Address) {
        let key = DataKey::Reputation(address.clone());
        let count: u32 = env.storage().persistent().get(&key).unwrap_or(0);
        env.storage().persistent().set(&key, &(count + 1));
    }
}

#[cfg(test)]
mod test;
