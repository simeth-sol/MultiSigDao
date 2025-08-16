// SPDX-License-Identifier: UNLICENSE

pragma solidity ^0.8.28;

contract MultiSigDao {
   address[] admin1;
   address[] admin2;
   address[] admin3;

    enum Status {Pending, Approved, Rejected}
   
    struct Proposal {
        string description;
        address proposer;
        Status status;
        uint256 voteCount;
    }
    mapping(uint256 => Proposal) public proposals;
    uint256 public proposalCount;

    modifier onlyAdmin() {
        require(msg.sender == admin1[0] || msg.sender == admin2[0] || msg.sender == admin3[0], "Not an admin");
        _;
    }
    function createProposal(string memory _description) public onlyAdmin {
        proposalCount++;
        proposals[proposalCount] = Proposal({
            description: _description,
            proposer: msg.sender,
            status: Status.Pending,
            voteCount: 0
        });
    }
    function vote(uint256 _proposalId) public onlyAdmin {
        Proposal storage proposal = proposals[_proposalId];
        require(proposal.status == Status.Pending, "Proposal not pending");
        proposal.voteCount++;
        if (proposal.voteCount >= 2) {
            proposal.status = Status.Approved;
        }
    }
    
    function approveProposal(uint256 _proposalId) public onlyAdmin {
        Proposal storage proposal = proposals[_proposalId];
        require(proposal.status == Status.Pending, "Proposal not pending");
        proposal.status = Status.Approved;
    }

    function rejectProposal(uint256 _proposalId) public onlyAdmin {
        Proposal storage proposal = proposals[_proposalId];
        require(proposal.status == Status.Pending, "Proposal not pending");
        proposal.status = Status.Rejected;
    }
}
