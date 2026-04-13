#![cfg(test)]

use super::*;
use soroban_sdk::testutils::{Address as _, Ledger};
use soroban_sdk::{token, Address, Env};

#[test]
fn test_escrow_flow() {
    let env = Env::default();
    env.mock_all_auths();

    let contract_id = env.register_contract(None, KapeLinkContract);
    let client = KapeLinkContractClient::new(&env, &contract_id);

    let payer = Address::generate(&env);
    let provider = Address::generate(&env);

    let token_admin = Address::generate(&env);
    let token_id = env.register_stellar_asset_contract_v2(token_admin.clone()).address();
    let token_client = token::StellarAssetClient::new(&env, &token_id);
    let token_admin_client = token::Client::new(&env, &token_id);

    token_client.mint(&payer, &1000);

    // Lock Escrow (duration 0)
    let uid = client.lock_handshake(&payer, &provider, &token_id, &500, &0);
    
    assert_eq!(token_admin_client.balance(&contract_id), 500);
    
    client.complete_handshake(&payer, &uid);
    assert_eq!(token_admin_client.balance(&provider), 500);
    assert_eq!(client.get_reputation(&provider), 1);
}

#[test]
fn test_streaming_flow() {
    let env = Env::default();
    env.mock_all_auths();

    let contract_id = env.register_contract(None, KapeLinkContract);
    let client = KapeLinkContractClient::new(&env, &contract_id);

    let payer = Address::generate(&env);
    let provider = Address::generate(&env);

    let token_admin = Address::generate(&env);
    let token_id = env.register_stellar_asset_contract_v2(token_admin.clone()).address();
    let token_client = token::StellarAssetClient::new(&env, &token_id);
    let token_admin_client = token::Client::new(&env, &token_id);

    token_client.mint(&payer, &1000);

    // Stream 500 USDC over 100 seconds
    let uid = client.lock_handshake(&payer, &provider, &token_id, &500, &100);

    // Fast forward 50 seconds
    env.ledger().with_mut(|li| li.timestamp += 50);

    // Should be able to claim 250
    client.claim_stream(&provider, &uid);
    assert_eq!(token_admin_client.balance(&provider), 250);

    // Fast forward another 50 seconds (end of stream)
    env.ledger().with_mut(|li| li.timestamp += 50);
    client.claim_stream(&provider, &uid);
    assert_eq!(token_admin_client.balance(&provider), 500);
    
    // Handshake should be removed
    assert!(client.get_handshake(&uid).is_none());
}

#[test]
fn test_streaming_pause() {
    let env = Env::default();
    env.mock_all_auths();

    let contract_id = env.register_contract(None, KapeLinkContract);
    let client = KapeLinkContractClient::new(&env, &contract_id);

    let payer = Address::generate(&env);
    let provider = Address::generate(&env);

    let token_admin = Address::generate(&env);
    let token_id = env.register_stellar_asset_contract_v2(token_admin.clone()).address();
    let token_client = token::StellarAssetClient::new(&env, &token_id);
    let token_admin_client = token::Client::new(&env, &token_id);

    token_client.mint(&payer, &1000);

    let uid = client.lock_handshake(&payer, &provider, &token_id, &500, &100);

    // Pause
    client.toggle_pause(&payer, &uid);

    // Fast forward 50 seconds
    env.ledger().with_mut(|li| li.timestamp += 50);

    // Claim should fail because paused
    let result = env.as_contract(&contract_id, || {
        client.try_claim_stream(&provider, &uid)
    });
    assert!(result.is_err());
}

#[test]
fn test_tipping() {
    let env = Env::default();
    env.mock_all_auths();

    let contract_id = env.register_contract(None, KapeLinkContract);
    let client = KapeLinkContractClient::new(&env, &contract_id);

    let payer = Address::generate(&env);
    let provider = Address::generate(&env);

    let token_admin = Address::generate(&env);
    let token_id = env.register_stellar_asset_contract_v2(token_admin.clone()).address();
    let token_client = token::StellarAssetClient::new(&env, &token_id);
    let token_admin_client = token::Client::new(&env, &token_id);

    token_client.mint(&payer, &1000);

    client.send_tip(&payer, &provider, &token_id, &10);
    assert_eq!(token_admin_client.balance(&provider), 10);
    assert_eq!(token_admin_client.balance(&payer), 990);
}

#[test]
fn test_refund_with_streaming() {
    let env = Env::default();
    env.mock_all_auths();

    let contract_id = env.register_contract(None, KapeLinkContract);
    let client = KapeLinkContractClient::new(&env, &contract_id);

    let payer = Address::generate(&env);
    let provider = Address::generate(&env);

    let token_admin = Address::generate(&env);
    let token_id = env.register_stellar_asset_contract_v2(token_admin.clone()).address();
    let token_client = token::StellarAssetClient::new(&env, &token_id);
    let token_admin_client = token::Client::new(&env, &token_id);

    token_client.mint(&payer, &1000);

    let uid = client.lock_handshake(&payer, &provider, &token_id, &500, &100);

    // 50% streamed
    env.ledger().with_mut(|li| li.timestamp += 50);
    client.claim_stream(&provider, &uid);

    // Provider decides to refund the rest
    client.refund_handshake(&provider, &uid);

    assert_eq!(token_admin_client.balance(&payer), 750); // 500 initial - 500/2 claimed + 250 refunded
    assert_eq!(token_admin_client.balance(&provider), 250);
    assert!(client.get_handshake(&uid).is_none());
}
