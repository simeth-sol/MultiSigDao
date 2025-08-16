import { ethers } from "hardhat";
import { expect } from "chai";
import { describe, it, beforeEach } from "mocha";



  describe("multiSigDao", () => {
    let multiSigDao: any;
    let admin1: any;
    let admin2: any;
    let admin3: any;

    beforeEach(async () => {

      const MultiSigDao = await ethers.getContractFactory("multiSigDao");
      [admin1, admin2, admin3] = await ethers.getSigners();
      multiSigDao = await MultiSigDao.deploy([admin1.address, admin2.address, admin3.address], 2);
      await multiSigDao.deployed();
    });

    it("should deploy with correct admins and threshold", async () => {
      expect(await multiSigDao.getAdmins()).to.deep.equal([admin1.address, admin2.address, admin3.address]);
      expect(await multiSigDao.threshold()).to.equal(2);
    });
    
    it("should allow admin to propose and execute a transaction", async () => {
      const recipient = ethers.Wallet.createRandom().address;
      const value = ethers.parseEther("1.0");
      const data = "0x";

      await multiSigDao.connect(admin1).proposeTransaction(recipient, value, data);
      const proposalId = await multiSigDao.getProposalCount() - 1;

      await multiSigDao.connect(admin2).approveTransaction(proposalId);
      expect(await multiSigDao.isApproved(proposalId, admin2.address)).to.be.true;

      await multiSigDao.connect(admin3).executeTransaction(proposalId);
      expect(await ethers.provider.getBalance(recipient)).to.equal(value);
    });
    it("should not allow non-admin to propose a transaction", async () => {
      const nonAdmin = ethers.Wallet.createRandom();
      const recipient = ethers.Wallet.createRandom().address;
      const value = ethers.parseEther("1.0");
      const data = "0x";

      await expect(multiSigDao.connect(nonAdmin).proposeTransaction(recipient, value, data))
        .to.be.revertedWith("Not an admin");
    });
  })