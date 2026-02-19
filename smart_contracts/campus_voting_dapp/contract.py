from algopy import (
    ARC4Contract,
    Bytes,
    Global,
    LocalState,
    String,
    Txn,
    UInt64,
    arc4,
    gtxn,
    itxn,
    op,
    subroutine,
)
from algopy.arc4 import abimethod, baremethod


class CampusVotingDapp(ARC4Contract):
    """
    Campus Voting DApp Smart Contract
    
    Supports:
    - Poll creation with up to 4 options and a deadline
    - One-person-one-vote enforcement via local state
    - Optional token-gating (require holding a specific ASA)
    - Transparent, tamper-proof vote counting
    - Public read methods for results & poll info
    """

    # Poll metadata (global state)
    question: String
    option_a: String
    option_b: String
    option_c: String
    option_d: String
    num_options: UInt64
    votes_a: UInt64
    votes_b: UInt64
    votes_c: UInt64
    votes_d: UInt64
    end_time: UInt64
    creator: arc4.Address
    token_id: UInt64          # 0 = no token-gating; >0 = ASA ID required
    total_votes: UInt64
    poll_active: UInt64       # 1 = active, 0 = not yet created

    # Local state: has_voted (0 = not voted, 1-4 = option chosen)
    has_voted: LocalState[UInt64]

    def __init__(self) -> None:
        self.question = String("")
        self.option_a = String("")
        self.option_b = String("")
        self.option_c = String("")
        self.option_d = String("")
        self.num_options = UInt64(0)
        self.votes_a = UInt64(0)
        self.votes_b = UInt64(0)
        self.votes_c = UInt64(0)
        self.votes_d = UInt64(0)
        self.end_time = UInt64(0)
        self.creator = arc4.Address(Global.zero_address)
        self.token_id = UInt64(0)
        self.total_votes = UInt64(0)
        self.poll_active = UInt64(0)
        self.has_voted = LocalState(UInt64, key="hv", description="Option voted (0=none)")

    @baremethod(allow_actions=["OptIn"])
    def opt_in(self) -> None:
        """Allow voters to opt-in to local state."""
        self.has_voted[Txn.sender] = UInt64(0)

    @abimethod()
    def create_poll(
        self,
        question: String,
        option_a: String,
        option_b: String,
        option_c: String,
        option_d: String,
        num_options: UInt64,
        duration_secs: UInt64,
        token_id: UInt64,
    ) -> UInt64:
        """
        Create a new poll. Only callable by the app creator.
        Returns the poll end timestamp.
        """
        assert Txn.sender == Global.creator_address, "Only creator can create polls"
        assert num_options >= UInt64(2), "Need at least 2 options"
        assert num_options <= UInt64(4), "Maximum 4 options allowed"
        assert duration_secs > UInt64(0), "Duration must be positive"

        self.question = question
        self.option_a = option_a
        self.option_b = option_b
        self.option_c = option_c
        self.option_d = option_d
        self.num_options = num_options
        self.votes_a = UInt64(0)
        self.votes_b = UInt64(0)
        self.votes_c = UInt64(0)
        self.votes_d = UInt64(0)
        self.end_time = Global.latest_timestamp + duration_secs
        self.creator = arc4.Address(Global.creator_address)
        self.token_id = token_id
        self.total_votes = UInt64(0)
        self.poll_active = UInt64(1)

        return self.end_time

    @abimethod()
    def vote(self, option: UInt64) -> String:
        """
        Cast a vote. Enforces:
        - Poll must be active
        - Voter must have opted in (has local state)
        - Voter must not have already voted
        - Option must be valid
        - If token_id > 0, sender must hold that ASA
        """
        assert self.poll_active == UInt64(1), "No active poll"
        assert Global.latest_timestamp < self.end_time, "Poll has ended"
        assert option >= UInt64(1), "Option must be 1-4"
        assert option <= self.num_options, "Invalid option number"

        # Check voter hasn't already voted (local state)
        current_vote = self.has_voted[Txn.sender]
        assert current_vote == UInt64(0), "Already voted"

        # Token-gating check: if token_id > 0, require ASA balance >= 1
        if self.token_id > UInt64(0):
            asset_balance, asset_exists = op.AssetHoldingGet.asset_balance(
                Txn.sender, self.token_id
            )
            assert asset_exists, "Must hold campus token to vote"
            assert asset_balance >= UInt64(1), "Insufficient campus token balance"

        # Record vote in local state
        self.has_voted[Txn.sender] = option

        # Tally vote
        if option == UInt64(1):
            self.votes_a = self.votes_a + UInt64(1)
        elif option == UInt64(2):
            self.votes_b = self.votes_b + UInt64(1)
        elif option == UInt64(3):
            self.votes_c = self.votes_c + UInt64(1)
        else:
            self.votes_d = self.votes_d + UInt64(1)

        self.total_votes = self.total_votes + UInt64(1)

        return String("Vote recorded successfully")

    @abimethod(readonly=True)
    def get_results(self) -> arc4.Tuple[arc4.UInt64, arc4.UInt64, arc4.UInt64, arc4.UInt64]:
        """Return vote counts for all 4 options."""
        return arc4.Tuple((
            arc4.UInt64(self.votes_a),
            arc4.UInt64(self.votes_b),
            arc4.UInt64(self.votes_c),
            arc4.UInt64(self.votes_d),
        ))

    @abimethod(readonly=True)
    def get_poll_info(self) -> arc4.Tuple[
        arc4.String,
        arc4.String,
        arc4.String,
        arc4.String,
        arc4.String,
        arc4.UInt64,
        arc4.UInt64,
        arc4.UInt64,
        arc4.UInt64,
    ]:
        """
        Return full poll info:
        (question, opt_a, opt_b, opt_c, opt_d, num_options, end_time, token_id, total_votes)
        """
        return arc4.Tuple((
            arc4.String(self.question),
            arc4.String(self.option_a),
            arc4.String(self.option_b),
            arc4.String(self.option_c),
            arc4.String(self.option_d),
            arc4.UInt64(self.num_options),
            arc4.UInt64(self.end_time),
            arc4.UInt64(self.token_id),
            arc4.UInt64(self.total_votes),
        ))

    @abimethod(readonly=True)
    def get_voter_status(self, voter: arc4.Address) -> arc4.UInt64:
        """Return the option a voter chose (0 = hasn't voted)."""
        return arc4.UInt64(self.has_voted.get(voter.native, default=UInt64(0)))

    @abimethod()
    def close_poll(self) -> String:
        """Creator can manually close the poll before the deadline."""
        assert Txn.sender == Global.creator_address, "Only creator can close poll"
        self.poll_active = UInt64(0)
        return String("Poll closed")
