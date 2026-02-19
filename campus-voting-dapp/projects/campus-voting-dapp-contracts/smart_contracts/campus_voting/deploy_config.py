import os
import algokit_utils
import logging

logger = logging.getLogger(__name__)

def deploy() -> None:
    from smart_contracts.artifacts.campus_voting.campus_voting_client import (
        CampusVotingFactory,
    )

    # Connect to Testnet using environment variables (ALGOD_SERVER etc from .env)
    algorand = algokit_utils.AlgorandClient.from_environment()

    # Load deployer from mnemonic in .env
    deployer_mnemonic = os.getenv("DEPLOYER_MNEMONIC")
    if not deployer_mnemonic:
        raise ValueError("DEPLOYER_MNEMONIC not set in .env")

    deployer = algorand.account.from_mnemonic(mnemonic=deployer_mnemonic)
    algorand.set_signer_from_account(deployer)

    logger.info(f"Deploying from: {deployer.address}")

    factory = CampusVotingFactory(
        algorand,
        default_sender=deployer.address,
        default_signer=deployer.signer,
    )

    app_client, result = factory.deploy(
        on_update=algokit_utils.OnUpdate.UpdateApp,
        on_schema_break=algokit_utils.OnSchemaBreak.ReplaceApp,
    )

    print(f"\n✅ Campus Voting DApp deployed to Testnet!")
    print(f"   App ID  : {app_client.app_id}")
    print(f"   App Addr: {app_client.app_address}")
    print(f"   VITE_APP_ID={app_client.app_id}")

    logger.info(f"Deployed {app_client.app_name} with App ID {app_client.app_id}")