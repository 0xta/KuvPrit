// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface IERC20 {
    function balanceOf(address account) external view returns (uint256);
    function transfer(address to, uint256 amount) external returns (bool);
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
}

/**
 * @title KUBpritBountyArcade
 * @notice Supports playing with BOTH Native KUB/tKUB and ERC-20/KAP-20 USDT
 *         on KUB Testnet (Chain ID 25925) and KUB Mainnet (Chain ID 96).
 * @dev Compile with evm_version = "paris" (KUB EVM rejects Shanghai PUSH0 opcode 0x5f)
 *      and deploy/call with --legacy (no EIP-1559).
 */
contract KUBpritBountyArcade {
    address public owner;
    address public gameMaster;

    // Native KUB / tKUB entry fee (0.10 KUB)
    uint256 public constant ENTRY_FEE = 0.10 ether;

    // Optional ERC-20 / KAP-20 USDT configuration
    IERC20 public usdtToken;
    uint256 public usdtEntryFee; // e.g. 100000 (0.10 USDT with 6 decimals) or 1e17 (18 decimals)

    struct GameSession {
        bool active;
        bool isUsdt;
        uint256 startedAt;
    }

    mapping(address => GameSession) public sessions;
    mapping(address => uint256) public casesSolved;
    mapping(address => uint256) public totalRewardEarned;
    mapping(address => uint256) public totalUsdtRewardEarned;

    event CaseOpened(address indexed player, uint256 entryFee, uint256 timestamp);
    event CaseOpenedWithToken(
        address indexed player,
        address indexed token,
        uint256 entryFee,
        uint256 timestamp
    );
    event CaseSettled(
        address indexed player,
        bool won,
        uint8 questionsUsed,
        uint256 rewardPaid,
        bool isUsdt,
        string caseTitle
    );
    event PoolFunded(address indexed funder, uint256 amount);
    event UsdtPoolFunded(address indexed funder, uint256 amount);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner");
        _;
    }

    modifier onlyGameMaster() {
        require(msg.sender == gameMaster || msg.sender == owner, "Only gameMaster");
        _;
    }

    constructor(
        address _gameMaster,
        address _usdtToken,
        uint256 _usdtEntryFee
    ) payable {
        owner = msg.sender;
        gameMaster = _gameMaster;
        if (_usdtToken != address(0)) {
            usdtToken = IERC20(_usdtToken);
            usdtEntryFee = _usdtEntryFee;
        }
    }

    receive() external payable {
        emit PoolFunded(msg.sender, msg.value);
    }

    function fundPool() external payable {
        require(msg.value > 0, "Send KUB to fund pool");
        emit PoolFunded(msg.sender, msg.value);
    }

    function fundUsdtPool(uint256 _amount) external {
        require(address(usdtToken) != address(0), "USDT not configured");
        require(_amount > 0, "Amount must be > 0");
        require(usdtToken.transferFrom(msg.sender, address(this), _amount), "USDT transfer failed");
        emit UsdtPoolFunded(msg.sender, _amount);
    }

    function setGameMaster(address _newGameMaster) external onlyOwner {
        gameMaster = _newGameMaster;
    }

    function setUsdtConfig(address _usdtToken, uint256 _usdtEntryFee) external onlyOwner {
        usdtToken = IERC20(_usdtToken);
        usdtEntryFee = _usdtEntryFee;
    }

    // ผู้เล่นจ่าย 0.10 KUB/tKUB เพื่อเริ่มคดีใหม่
    function startCase() external payable {
        require(msg.value == ENTRY_FEE, "Entry fee is 0.10 KUB");
        require(address(this).balance >= 0.30 ether, "Bounty pool low");
        sessions[msg.sender] = GameSession({
            active: true,
            isUsdt: false,
            startedAt: block.timestamp
        });
        emit CaseOpened(msg.sender, msg.value, block.timestamp);
    }

    // ผู้เล่นจ่าย USDT (หลัง approve แล้ว) เพื่อเริ่มคดีใหม่
    function startCaseWithUSDT() external {
        require(address(usdtToken) != address(0) && usdtEntryFee > 0, "USDT not configured");
        require(
            usdtToken.transferFrom(msg.sender, address(this), usdtEntryFee),
            "USDT entry transfer failed"
        );
        uint256 maxReward = (usdtEntryFee * 30) / 10; // 3.0x max payout
        require(usdtToken.balanceOf(address(this)) >= maxReward, "USDT bounty pool low");

        sessions[msg.sender] = GameSession({
            active: true,
            isUsdt: true,
            startedAt: block.timestamp
        });
        emit CaseOpenedWithToken(msg.sender, address(usdtToken), usdtEntryFee, block.timestamp);
    }

    // Backend (gameMaster) สั่งสรุปคดีและจ่ายรางวัลคืน (KUB หรือ USDT ตามที่ใช้เปิดคดี)
    function settleCase(
        address _player,
        bool _won,
        uint8 _questionsUsed,
        string calldata _caseTitle
    ) external onlyGameMaster {
        GameSession memory s = sessions[_player];
        require(s.active, "No active case");
        sessions[_player].active = false;

        uint256 reward = 0;
        if (_won) {
            uint256 mult = 15; // 1.5x (4 questions)
            if (_questionsUsed <= 1) {
                mult = 30; // 3.0x
            } else if (_questionsUsed == 2) {
                mult = 25; // 2.5x
            } else if (_questionsUsed == 3) {
                mult = 20; // 2.0x
            }

            casesSolved[_player] += 1;

            if (s.isUsdt) {
                reward = (usdtEntryFee * mult) / 10;
                require(usdtToken.balanceOf(address(this)) >= reward, "Insufficient USDT pool");
                totalUsdtRewardEarned[_player] += reward;
                require(usdtToken.transfer(_player, reward), "USDT reward transfer failed");
            } else {
                reward = (ENTRY_FEE * mult) / 10;
                require(address(this).balance >= reward, "Insufficient KUB pool");
                totalRewardEarned[_player] += reward;
                (bool success, ) = payable(_player).call{value: reward}("");
                require(success, "KUB reward transfer failed");
            }
        }

        emit CaseSettled(_player, _won, _questionsUsed, reward, s.isUsdt, _caseTitle);
    }

    function getPoolBalance() external view returns (uint256) {
        return address(this).balance;
    }

    function getUsdtPoolBalance() external view returns (uint256) {
        if (address(usdtToken) == address(0)) return 0;
        return usdtToken.balanceOf(address(this));
    }

    function emergencyWithdraw(uint256 _amount) external onlyOwner {
        (bool success, ) = payable(owner).call{value: _amount}("");
        require(success, "Withdraw failed");
    }

    function emergencyWithdrawUsdt(uint256 _amount) external onlyOwner {
        require(address(usdtToken) != address(0), "USDT not configured");
        require(usdtToken.transfer(owner, _amount), "USDT withdraw failed");
    }
}
