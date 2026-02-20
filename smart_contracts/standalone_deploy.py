"""
Direct deployment using raw algosdk — avoids the TEAL compile endpoint
(which is blocked on algonode.cloud free tier).

Uses the pre-compiled bytecode embedded in the ARC56 JSON spec.
"""
import os
import base64
import json
from pathlib import Path

import algosdk
from algosdk.v2client import algod, indexer
from algosdk.transaction import ApplicationCreateTxn, StateSchema, wait_for_confirmation
from dotenv import load_dotenv

def deploy():
    load_dotenv()

    # 1. Load mnemonic
    mnemonic = os.getenv("DEPLOYER_MNEMONIC")
    if not mnemonic:
        print("❌ DEPLOYER_MNEMONIC not set in .env")
        return

    private_key = algosdk.mnemonic.to_private_key(mnemonic)
    sender = algosdk.account.address_from_private_key(private_key)
    print(f"Deploying from: {sender}")

    # 2. Connect to Testnet (nodely.dev — fully open node, no compile restriction)
    algod_client = algod.AlgodClient(
        "",
        "https://testnet-api.4160.nodely.dev",
    )

    # 3. Load ARC56 spec and extract pre-compiled bytecode
    spec_path = Path(__file__).parent / "artifacts" / "campus_voting_dapp" / "CampusVotingDapp.arc56.json"
    spec = json.loads(spec_path.read_text())

    approval_b64 = spec["byteCode"]["approval"]
    clear_b64    = spec["byteCode"]["clear"]
    approval_program = base64.b64decode(approval_b64)
    clear_program    = base64.b64decode(clear_b64)

    # 4. Global/local state schema (from ARC56 spec)
    global_bytes = spec["state"]["schema"]["global"]["bytes"]   # 6
    global_ints  = spec["state"]["schema"]["global"]["ints"]    # 9
    local_bytes  = spec["state"]["schema"]["local"]["bytes"]    # 0
    local_ints   = spec["state"]["schema"]["local"]["ints"]     # 1

    global_schema = StateSchema(num_uints=global_ints, num_byte_slices=global_bytes)
    local_schema  = StateSchema(num_uints=local_ints,  num_byte_slices=local_bytes)

    # 5. Get suggested params
    params = algod_client.suggested_params()

    # 6. Build ApplicationCreate transaction
    txn = ApplicationCreateTxn(
        sender=sender,
        sp=params,
        on_complete=algosdk.transaction.OnComplete.NoOpOC,
        approval_program=approval_program,
        clear_program=clear_program,
        global_schema=global_schema,
        local_schema=local_schema,
    )

    # 7. Sign
    signed_txn = txn.sign(private_key)

    # 8. Submit
    print("Submitting ApplicationCreate transaction...")
    tx_id = algod_client.send_transaction(signed_txn)
    print(f"Tx ID: {tx_id}")

    # 9. Wait for confirmation
    print("Waiting for confirmation...")
    result = wait_for_confirmation(algod_client, tx_id, wait_rounds=8)
    app_id = result["application-index"]

    print(f"\n✅ SUCCESS!")
    print(f"   App ID       : {app_id}")
    print(f"   Tx ID        : {tx_id}")
    print(f"\n➡️  Update your .env files:")
    print(f"   frontend/.env    →  VITE_APP_ID={app_id}")
    print(f"   server-code .env →  APP_ID={app_id}")

if __name__ == "__main__":
    deploy()
