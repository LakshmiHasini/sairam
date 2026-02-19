import logging

import algokit_utils

logger = logging.getLogger(__name__)


def deploy() -> None:
    from smart_contracts.artifacts.campus_voting_dapp.campus_voting_dapp_client import (
        CampusVotingDappFactory,
        CreatePollArgs,
    )

    algorand = algokit_utils.AlgorandClient.from_environment()
    deployer = algorand.account.from_environment("DEPLOYER")

    factory = algorand.client.get_typed_app_factory(
        CampusVotingDappFactory, default_sender=deployer.address
    )

    app_client, result = factory.deploy(
        on_update=algokit_utils.OnUpdate.AppendApp,
        on_schema_break=algokit_utils.OnSchemaBreak.AppendApp,
    )

    logger.info(f"✅ Campus Voting DApp deployed!")
    logger.info(f"   App ID  : {app_client.app_id}")
    logger.info(f"   App Addr: {app_client.app_address}")

    # Fund the app account with minimum balance
    if result.operation_performed in [
        algokit_utils.OperationPerformed.Create,
        algokit_utils.OperationPerformed.Replace,
    ]:
        algorand.send.payment(
            algokit_utils.PaymentParams(
                amount=algokit_utils.AlgoAmount(algo=1),
                sender=deployer.address,
                receiver=app_client.app_address,
            )
        )
        logger.info("   Funded app account with 1 ALGO")

        # Create an initial demo poll
        response = app_client.send.create_poll(
            args=CreatePollArgs(
                question="Which tech stack should our campus hackathon use?",
                option_a="React + Algorand",
                option_b="Vue + Ethereum",
                option_c="Angular + Solana",
                option_d="Svelte + Polkadot",
                num_options=4,
                duration_secs=86400 * 7,  # 7 days
                token_id=0,               # No token-gating for demo
            )
        )
        logger.info(f"   Demo poll created! End time: {response.abi_return}")

    # Print .env snippet for the frontend
    logger.info("")
    logger.info("📋 Add this to your frontend/.env file:")
    logger.info(f"   VITE_APP_ID={app_client.app_id}")
