import algokit_utils
import logging

logger = logging.getLogger(__name__)

def deploy() -> None:
    from smart_contracts.artifacts.campus_voting.campus_voting_client import (
        HelloArgs,
        CampusVotingFactory,
    )

    algorand = algokit_utils.AlgorandClient.from_environment()

    # ✅ Create random account instead of reading mnemonic
    deployer_ = algorand.account.random()
    
    # Use the dispenser to fund the account
    algorand.account.ensure_funded(
        deployer_, 
        algorand.account.localnet_dispenser(),
        algokit_utils.AlgoAmount(algo=10)
    )

    factory = algorand.client.get_typed_app_factory(
        CampusVotingFactory, default_sender=deployer_.address
    )

    app_client, result = factory.deploy(
        on_update=algokit_utils.OnUpdate.AppendApp,
        on_schema_break=algokit_utils.OnSchemaBreak.AppendApp,
    )

    if result.operation_performed in [
        algokit_utils.OperationPerformed.Create,
        algokit_utils.OperationPerformed.Replace,
    ]:
        algorand.send.payment(
            algokit_utils.PaymentParams(
                amount=algokit_utils.AlgoAmount(algo=1),
                sender=deployer_.address,
                receiver=app_client.app_address,
            )
        )

    name = "world"
    response = app_client.send.hello(args=HelloArgs(name=name))
    print(f"\n✅ Campus Voting DApp deployed to LocalNet!")
    print(f"   App ID  : {app_client.app_id}")
    print(f"   App Name: {app_client.app_name}")
    print(f"   VITE_APP_ID={app_client.app_id}")
    
    logger.info(
        f"Called hello on {app_client.app_name} ({app_client.app_id}) "
        f"with name={name}, received: {response.abi_return}"
    )