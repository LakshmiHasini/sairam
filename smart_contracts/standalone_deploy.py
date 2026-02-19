import os
from pathlib import Path
from algokit_utils import (
    AlgorandClient,
    get_account,
    OnSchemaBreak,
    OnUpdate,
    Arc56Contract
)
from dotenv import load_dotenv

def deploy():
    load_dotenv()
    
    # 1. Setup Client
    client = AlgorandClient.testnet()
    
    # 2. Get Deployer Account
    deployer_mnemonic = os.getenv("DEPLOYER_MNEMONIC")
    if not deployer_mnemonic:
        print("\n❌ DEPLOYER_MNEMONIC not found in .env")
        return

    deployer = client.account.from_mnemonic(deployer_mnemonic)
    print(f"Deploying from: {deployer.address}")

    # 3. Load App Spec
    app_spec_path = Path(__file__).parent / "artifacts" / "campus_voting_dapp" / "CampusVotingDapp.arc56.json"
    if not app_spec_path.exists():
        print(f"❌ App spec not found at {app_spec_path}")
        return
        
    app_spec = Arc56Contract.from_json(app_spec_path.read_text())

    # 4. Deploy App
    print("Deploying Campus Voting DApp to Testnet...")
    
    deploy_result = client.app.deploy(
        app_spec=app_spec,
        deployer=deployer.address,
        on_schema_break=OnSchemaBreak.ReplaceApp,
        on_update=OnUpdate.UpdateApp,
        signer=deployer.signer
    )

    app_id = deploy_result.app_id
    print(f"\n✅ SUCCESS! App ID: {app_id}")
    print(f"Update your frontend/.env with: VITE_APP_ID={app_id}")

if __name__ == "__main__":
    deploy()
