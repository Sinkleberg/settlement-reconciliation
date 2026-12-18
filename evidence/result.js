window.SETTLEMENT_RESULT = {
  "baseline": {
    "closes": [
      {
        "activity_cents": {
          "capture": 55000,
          "chargeback": -12000,
          "fee": -1650,
          "refund": -3000,
          "reversal": 0
        },
        "bank_bridge": {
          "ending_held_cents": 0,
          "known_held_cents": 0,
          "newly_verified_cents": 14250,
          "opening_held_cents": 0,
          "posted_cents": 14250,
          "unlinked_cents": 0
        },
        "cutoff": "2026-09-30",
        "payouts": [
          {
            "bank_cents": 14250,
            "claimed": [
              {
                "cents": 15000,
                "event_id": "EV-001",
                "order_key": "000101",
                "payout_id": "P-0001"
              },
              {
                "cents": -750,
                "event_id": "EV-002",
                "order_key": "000101",
                "payout_id": "P-0001"
              }
            ],
            "claimed_cents": 14250,
            "deposits": [
              {
                "bank_id": "B-0001",
                "cents": 14250,
                "payout_ref": "P-0001",
                "posted_on": "2026-09-29"
              }
            ],
            "expected": [
              {
                "cents": 15000,
                "event_id": "EV-001",
                "order_key": "000101",
                "payout_id": "P-0001"
              },
              {
                "cents": -750,
                "event_id": "EV-002",
                "order_key": "000101",
                "payout_id": "P-0001"
              }
            ],
            "issued_on": "2026-09-26",
            "net_cents": 14250,
            "payout_id": "P-0001",
            "state": "CLEARED"
          },
          {
            "bank_cents": 0,
            "claimed": [
              {
                "cents": 10000,
                "event_id": "EV-001",
                "order_key": "000101",
                "payout_id": "P-0002"
              },
              {
                "cents": 18000,
                "event_id": "EV-003",
                "order_key": "000102",
                "payout_id": "P-0002"
              },
              {
                "cents": -540,
                "event_id": "EV-004",
                "order_key": "000102",
                "payout_id": "P-0002"
              },
              {
                "cents": -3000,
                "event_id": "EV-005",
                "order_key": "000102",
                "payout_id": "P-0002"
              }
            ],
            "claimed_cents": 24460,
            "deposits": [],
            "expected": [
              {
                "cents": 10000,
                "event_id": "EV-001",
                "order_key": "000101",
                "payout_id": "P-0002"
              },
              {
                "cents": 18000,
                "event_id": "EV-003",
                "order_key": "000102",
                "payout_id": "P-0002"
              },
              {
                "cents": -540,
                "event_id": "EV-004",
                "order_key": "000102",
                "payout_id": "P-0002"
              },
              {
                "cents": -3000,
                "event_id": "EV-005",
                "order_key": "000102",
                "payout_id": "P-0002"
              }
            ],
            "issued_on": "2026-09-29",
            "net_cents": 24460,
            "payout_id": "P-0002",
            "state": "PENDING_BANK"
          }
        ],
        "processor_bridge": {
          "cumulative_verified_cents": 14250,
          "ending_cents": 24100,
          "held_cents": 0,
          "net_activity_cents": 38350,
          "newly_verified_cents": 14250,
          "opening_cents": 0,
          "pending_cents": 24460,
          "unissued_cents": -360
        },
        "unlinked_bank_rows": []
      },
      {
        "activity_cents": {
          "capture": 46600,
          "chargeback": 0,
          "fee": -1398,
          "refund": -2800,
          "reversal": 12000
        },
        "bank_bridge": {
          "ending_held_cents": 42402,
          "known_held_cents": 36000,
          "newly_verified_cents": 36100,
          "opening_held_cents": 0,
          "posted_cents": 78502,
          "unlinked_cents": 6402
        },
        "cutoff": "2026-10-31",
        "payouts": [
          {
            "bank_cents": 14250,
            "claimed": [
              {
                "cents": 15000,
                "event_id": "EV-001",
                "order_key": "000101",
                "payout_id": "P-0001"
              },
              {
                "cents": -750,
                "event_id": "EV-002",
                "order_key": "000101",
                "payout_id": "P-0001"
              }
            ],
            "claimed_cents": 14250,
            "deposits": [
              {
                "bank_id": "B-0001",
                "cents": 14250,
                "payout_ref": "P-0001",
                "posted_on": "2026-09-29"
              }
            ],
            "expected": [
              {
                "cents": 15000,
                "event_id": "EV-001",
                "order_key": "000101",
                "payout_id": "P-0001"
              },
              {
                "cents": -750,
                "event_id": "EV-002",
                "order_key": "000101",
                "payout_id": "P-0001"
              }
            ],
            "issued_on": "2026-09-26",
            "net_cents": 14250,
            "payout_id": "P-0001",
            "state": "CLEARED"
          },
          {
            "bank_cents": 24460,
            "claimed": [
              {
                "cents": 10000,
                "event_id": "EV-001",
                "order_key": "000101",
                "payout_id": "P-0002"
              },
              {
                "cents": 18000,
                "event_id": "EV-003",
                "order_key": "000102",
                "payout_id": "P-0002"
              },
              {
                "cents": -540,
                "event_id": "EV-004",
                "order_key": "000102",
                "payout_id": "P-0002"
              },
              {
                "cents": -3000,
                "event_id": "EV-005",
                "order_key": "000102",
                "payout_id": "P-0002"
              }
            ],
            "claimed_cents": 24460,
            "deposits": [
              {
                "bank_id": "B-0002",
                "cents": 12000,
                "payout_ref": "P-0002",
                "posted_on": "2026-10-01"
              },
              {
                "bank_id": "B-0003",
                "cents": 12460,
                "payout_ref": "P-0002",
                "posted_on": "2026-10-02"
              }
            ],
            "expected": [
              {
                "cents": 10000,
                "event_id": "EV-001",
                "order_key": "000101",
                "payout_id": "P-0002"
              },
              {
                "cents": 18000,
                "event_id": "EV-003",
                "order_key": "000102",
                "payout_id": "P-0002"
              },
              {
                "cents": -540,
                "event_id": "EV-004",
                "order_key": "000102",
                "payout_id": "P-0002"
              },
              {
                "cents": -3000,
                "event_id": "EV-005",
                "order_key": "000102",
                "payout_id": "P-0002"
              }
            ],
            "issued_on": "2026-09-29",
            "net_cents": 24460,
            "payout_id": "P-0002",
            "state": "CLEARED"
          },
          {
            "bank_cents": 11640,
            "claimed": [
              {
                "cents": 12000,
                "event_id": "EV-006",
                "order_key": "000103",
                "payout_id": "P-0003"
              },
              {
                "cents": -360,
                "event_id": "EV-007",
                "order_key": "000103",
                "payout_id": "P-0003"
              },
              {
                "cents": -12000,
                "event_id": "EV-008",
                "order_key": "000103",
                "payout_id": "P-0003"
              },
              {
                "cents": 12000,
                "event_id": "EV-009",
                "order_key": "000103",
                "payout_id": "P-0003"
              }
            ],
            "claimed_cents": 11640,
            "deposits": [
              {
                "bank_id": "B-0004",
                "cents": 11640,
                "payout_ref": "P-0003",
                "posted_on": "2026-10-08"
              }
            ],
            "expected": [
              {
                "cents": 12000,
                "event_id": "EV-006",
                "order_key": "000103",
                "payout_id": "P-0003"
              },
              {
                "cents": -360,
                "event_id": "EV-007",
                "order_key": "000103",
                "payout_id": "P-0003"
              },
              {
                "cents": -12000,
                "event_id": "EV-008",
                "order_key": "000103",
                "payout_id": "P-0003"
              },
              {
                "cents": 12000,
                "event_id": "EV-009",
                "order_key": "000103",
                "payout_id": "P-0003"
              }
            ],
            "issued_on": "2026-10-06",
            "net_cents": 11640,
            "payout_id": "P-0003",
            "state": "CLEARED"
          },
          {
            "bank_cents": 18000,
            "claimed": [
              {
                "cents": 20000,
                "event_id": "EV-013",
                "order_key": "000105",
                "payout_id": "P-0004"
              },
              {
                "cents": -600,
                "event_id": "EV-014",
                "order_key": "000105",
                "payout_id": "P-0004"
              },
              {
                "cents": -1400,
                "event_id": "EV-015",
                "order_key": "000105",
                "payout_id": "P-0004"
              }
            ],
            "claimed_cents": 18000,
            "deposits": [
              {
                "bank_id": "B-0005",
                "cents": 18000,
                "payout_ref": "P-0004",
                "posted_on": "2026-10-14"
              }
            ],
            "expected": [
              {
                "cents": 20000,
                "event_id": "EV-010",
                "order_key": "000104",
                "payout_id": "P-0004"
              },
              {
                "cents": -600,
                "event_id": "EV-011",
                "order_key": "000104",
                "payout_id": "P-0004"
              },
              {
                "cents": -1400,
                "event_id": "EV-012",
                "order_key": "000104",
                "payout_id": "P-0004"
              }
            ],
            "issued_on": "2026-10-12",
            "net_cents": 18000,
            "payout_id": "P-0004",
            "state": "HELD_ALLOCATION"
          },
          {
            "bank_cents": 18000,
            "claimed": [
              {
                "cents": 20000,
                "event_id": "EV-010",
                "order_key": "000104",
                "payout_id": "P-0005"
              },
              {
                "cents": -600,
                "event_id": "EV-011",
                "order_key": "000104",
                "payout_id": "P-0005"
              },
              {
                "cents": -1400,
                "event_id": "EV-012",
                "order_key": "000104",
                "payout_id": "P-0005"
              }
            ],
            "claimed_cents": 18000,
            "deposits": [
              {
                "bank_id": "B-0006",
                "cents": 18000,
                "payout_ref": "P-0005",
                "posted_on": "2026-10-14"
              }
            ],
            "expected": [
              {
                "cents": 20000,
                "event_id": "EV-013",
                "order_key": "000105",
                "payout_id": "P-0005"
              },
              {
                "cents": -600,
                "event_id": "EV-014",
                "order_key": "000105",
                "payout_id": "P-0005"
              },
              {
                "cents": -1400,
                "event_id": "EV-015",
                "order_key": "000105",
                "payout_id": "P-0005"
              }
            ],
            "issued_on": "2026-10-12",
            "net_cents": 18000,
            "payout_id": "P-0005",
            "state": "HELD_ALLOCATION"
          },
          {
            "bank_cents": 0,
            "claimed": [
              {
                "cents": 6600,
                "event_id": "EV-016",
                "order_key": "000106",
                "payout_id": "P-0006"
              },
              {
                "cents": -198,
                "event_id": "EV-017",
                "order_key": "000106",
                "payout_id": "P-0006"
              }
            ],
            "claimed_cents": 6402,
            "deposits": [],
            "expected": [
              {
                "cents": 6600,
                "event_id": "EV-016",
                "order_key": "000106",
                "payout_id": "P-0006"
              },
              {
                "cents": -198,
                "event_id": "EV-017",
                "order_key": "000106",
                "payout_id": "P-0006"
              }
            ],
            "issued_on": "2026-10-28",
            "net_cents": 6402,
            "payout_id": "P-0006",
            "state": "PENDING_BANK"
          }
        ],
        "processor_bridge": {
          "cumulative_verified_cents": 50350,
          "ending_cents": 42402,
          "held_cents": 36000,
          "net_activity_cents": 54402,
          "newly_verified_cents": 36100,
          "opening_cents": 24100,
          "pending_cents": 6402,
          "unissued_cents": 0
        },
        "unlinked_bank_rows": [
          {
            "bank_id": "B-0007",
            "cents": 6402,
            "payout_ref": "P-9999",
            "posted_on": "2026-10-30",
            "state": "HELD_UNKNOWN_REFERENCE"
          }
        ]
      }
    ],
    "fingerprint": "2c29ae3e4a8a9c01610c2334ed31bbf787875067d6b542043105b3000f2c9792",
    "generation": 1,
    "profile": "baseline",
    "source_sha256": {
      "bank.csv": {
        "records": 7,
        "sha256": "a2028a5000bb635a8ac83f9c419c156b2ee781d0070f2e71943ffbac17682e9b"
      },
      "claims-baseline.csv": {
        "records": 18,
        "sha256": "837af67b6d095996279b3371e0bc3a423cc7cba86c1da012e50ea2d1efcb13f4"
      },
      "orders.csv": {
        "records": 6,
        "sha256": "3152b021ca469c399537d5c01de1a5a5e7f3e430139c9dc8c08eda99a487f573"
      },
      "payouts.csv": {
        "records": 6,
        "sha256": "490a62de858ff4efcbf3d9e6c503775988fca1d0d9b968368d0493d9623007a3"
      },
      "processor.csv": {
        "records": 17,
        "sha256": "582c4735d5f289b913d30355db516028cf8d86433a5013b7a664a818f4c486c9"
      },
      "remittance.csv": {
        "records": 18,
        "sha256": "f24bc298097eccd3e5667fb44ff6e51b1aab069dc03532e192782e8b44d2bd35"
      }
    },
    "split_capture": [
      {
        "cents": 15000,
        "event_id": "EV-001",
        "order_key": "000101",
        "payout_id": "P-0001"
      },
      {
        "cents": 10000,
        "event_id": "EV-001",
        "order_key": "000101",
        "payout_id": "P-0002"
      }
    ]
  },
  "corrected": {
    "closes": [
      {
        "activity_cents": {
          "capture": 55000,
          "chargeback": -12000,
          "fee": -1650,
          "refund": -3000,
          "reversal": 0
        },
        "bank_bridge": {
          "ending_held_cents": 0,
          "known_held_cents": 0,
          "newly_verified_cents": 14250,
          "opening_held_cents": 0,
          "posted_cents": 14250,
          "unlinked_cents": 0
        },
        "cutoff": "2026-09-30",
        "payouts": [
          {
            "bank_cents": 14250,
            "claimed": [
              {
                "cents": 15000,
                "event_id": "EV-001",
                "order_key": "000101",
                "payout_id": "P-0001"
              },
              {
                "cents": -750,
                "event_id": "EV-002",
                "order_key": "000101",
                "payout_id": "P-0001"
              }
            ],
            "claimed_cents": 14250,
            "deposits": [
              {
                "bank_id": "B-0001",
                "cents": 14250,
                "payout_ref": "P-0001",
                "posted_on": "2026-09-29"
              }
            ],
            "expected": [
              {
                "cents": 15000,
                "event_id": "EV-001",
                "order_key": "000101",
                "payout_id": "P-0001"
              },
              {
                "cents": -750,
                "event_id": "EV-002",
                "order_key": "000101",
                "payout_id": "P-0001"
              }
            ],
            "issued_on": "2026-09-26",
            "net_cents": 14250,
            "payout_id": "P-0001",
            "state": "CLEARED"
          },
          {
            "bank_cents": 0,
            "claimed": [
              {
                "cents": 10000,
                "event_id": "EV-001",
                "order_key": "000101",
                "payout_id": "P-0002"
              },
              {
                "cents": 18000,
                "event_id": "EV-003",
                "order_key": "000102",
                "payout_id": "P-0002"
              },
              {
                "cents": -540,
                "event_id": "EV-004",
                "order_key": "000102",
                "payout_id": "P-0002"
              },
              {
                "cents": -3000,
                "event_id": "EV-005",
                "order_key": "000102",
                "payout_id": "P-0002"
              }
            ],
            "claimed_cents": 24460,
            "deposits": [],
            "expected": [
              {
                "cents": 10000,
                "event_id": "EV-001",
                "order_key": "000101",
                "payout_id": "P-0002"
              },
              {
                "cents": 18000,
                "event_id": "EV-003",
                "order_key": "000102",
                "payout_id": "P-0002"
              },
              {
                "cents": -540,
                "event_id": "EV-004",
                "order_key": "000102",
                "payout_id": "P-0002"
              },
              {
                "cents": -3000,
                "event_id": "EV-005",
                "order_key": "000102",
                "payout_id": "P-0002"
              }
            ],
            "issued_on": "2026-09-29",
            "net_cents": 24460,
            "payout_id": "P-0002",
            "state": "PENDING_BANK"
          }
        ],
        "processor_bridge": {
          "cumulative_verified_cents": 14250,
          "ending_cents": 24100,
          "held_cents": 0,
          "net_activity_cents": 38350,
          "newly_verified_cents": 14250,
          "opening_cents": 0,
          "pending_cents": 24460,
          "unissued_cents": -360
        },
        "unlinked_bank_rows": []
      },
      {
        "activity_cents": {
          "capture": 46600,
          "chargeback": 0,
          "fee": -1398,
          "refund": -2800,
          "reversal": 12000
        },
        "bank_bridge": {
          "ending_held_cents": 6402,
          "known_held_cents": 0,
          "newly_verified_cents": 72100,
          "opening_held_cents": 0,
          "posted_cents": 78502,
          "unlinked_cents": 6402
        },
        "cutoff": "2026-10-31",
        "payouts": [
          {
            "bank_cents": 14250,
            "claimed": [
              {
                "cents": 15000,
                "event_id": "EV-001",
                "order_key": "000101",
                "payout_id": "P-0001"
              },
              {
                "cents": -750,
                "event_id": "EV-002",
                "order_key": "000101",
                "payout_id": "P-0001"
              }
            ],
            "claimed_cents": 14250,
            "deposits": [
              {
                "bank_id": "B-0001",
                "cents": 14250,
                "payout_ref": "P-0001",
                "posted_on": "2026-09-29"
              }
            ],
            "expected": [
              {
                "cents": 15000,
                "event_id": "EV-001",
                "order_key": "000101",
                "payout_id": "P-0001"
              },
              {
                "cents": -750,
                "event_id": "EV-002",
                "order_key": "000101",
                "payout_id": "P-0001"
              }
            ],
            "issued_on": "2026-09-26",
            "net_cents": 14250,
            "payout_id": "P-0001",
            "state": "CLEARED"
          },
          {
            "bank_cents": 24460,
            "claimed": [
              {
                "cents": 10000,
                "event_id": "EV-001",
                "order_key": "000101",
                "payout_id": "P-0002"
              },
              {
                "cents": 18000,
                "event_id": "EV-003",
                "order_key": "000102",
                "payout_id": "P-0002"
              },
              {
                "cents": -540,
                "event_id": "EV-004",
                "order_key": "000102",
                "payout_id": "P-0002"
              },
              {
                "cents": -3000,
                "event_id": "EV-005",
                "order_key": "000102",
                "payout_id": "P-0002"
              }
            ],
            "claimed_cents": 24460,
            "deposits": [
              {
                "bank_id": "B-0002",
                "cents": 12000,
                "payout_ref": "P-0002",
                "posted_on": "2026-10-01"
              },
              {
                "bank_id": "B-0003",
                "cents": 12460,
                "payout_ref": "P-0002",
                "posted_on": "2026-10-02"
              }
            ],
            "expected": [
              {
                "cents": 10000,
                "event_id": "EV-001",
                "order_key": "000101",
                "payout_id": "P-0002"
              },
              {
                "cents": 18000,
                "event_id": "EV-003",
                "order_key": "000102",
                "payout_id": "P-0002"
              },
              {
                "cents": -540,
                "event_id": "EV-004",
                "order_key": "000102",
                "payout_id": "P-0002"
              },
              {
                "cents": -3000,
                "event_id": "EV-005",
                "order_key": "000102",
                "payout_id": "P-0002"
              }
            ],
            "issued_on": "2026-09-29",
            "net_cents": 24460,
            "payout_id": "P-0002",
            "state": "CLEARED"
          },
          {
            "bank_cents": 11640,
            "claimed": [
              {
                "cents": 12000,
                "event_id": "EV-006",
                "order_key": "000103",
                "payout_id": "P-0003"
              },
              {
                "cents": -360,
                "event_id": "EV-007",
                "order_key": "000103",
                "payout_id": "P-0003"
              },
              {
                "cents": -12000,
                "event_id": "EV-008",
                "order_key": "000103",
                "payout_id": "P-0003"
              },
              {
                "cents": 12000,
                "event_id": "EV-009",
                "order_key": "000103",
                "payout_id": "P-0003"
              }
            ],
            "claimed_cents": 11640,
            "deposits": [
              {
                "bank_id": "B-0004",
                "cents": 11640,
                "payout_ref": "P-0003",
                "posted_on": "2026-10-08"
              }
            ],
            "expected": [
              {
                "cents": 12000,
                "event_id": "EV-006",
                "order_key": "000103",
                "payout_id": "P-0003"
              },
              {
                "cents": -360,
                "event_id": "EV-007",
                "order_key": "000103",
                "payout_id": "P-0003"
              },
              {
                "cents": -12000,
                "event_id": "EV-008",
                "order_key": "000103",
                "payout_id": "P-0003"
              },
              {
                "cents": 12000,
                "event_id": "EV-009",
                "order_key": "000103",
                "payout_id": "P-0003"
              }
            ],
            "issued_on": "2026-10-06",
            "net_cents": 11640,
            "payout_id": "P-0003",
            "state": "CLEARED"
          },
          {
            "bank_cents": 18000,
            "claimed": [
              {
                "cents": 20000,
                "event_id": "EV-010",
                "order_key": "000104",
                "payout_id": "P-0004"
              },
              {
                "cents": -600,
                "event_id": "EV-011",
                "order_key": "000104",
                "payout_id": "P-0004"
              },
              {
                "cents": -1400,
                "event_id": "EV-012",
                "order_key": "000104",
                "payout_id": "P-0004"
              }
            ],
            "claimed_cents": 18000,
            "deposits": [
              {
                "bank_id": "B-0005",
                "cents": 18000,
                "payout_ref": "P-0004",
                "posted_on": "2026-10-14"
              }
            ],
            "expected": [
              {
                "cents": 20000,
                "event_id": "EV-010",
                "order_key": "000104",
                "payout_id": "P-0004"
              },
              {
                "cents": -600,
                "event_id": "EV-011",
                "order_key": "000104",
                "payout_id": "P-0004"
              },
              {
                "cents": -1400,
                "event_id": "EV-012",
                "order_key": "000104",
                "payout_id": "P-0004"
              }
            ],
            "issued_on": "2026-10-12",
            "net_cents": 18000,
            "payout_id": "P-0004",
            "state": "CLEARED"
          },
          {
            "bank_cents": 18000,
            "claimed": [
              {
                "cents": 20000,
                "event_id": "EV-013",
                "order_key": "000105",
                "payout_id": "P-0005"
              },
              {
                "cents": -600,
                "event_id": "EV-014",
                "order_key": "000105",
                "payout_id": "P-0005"
              },
              {
                "cents": -1400,
                "event_id": "EV-015",
                "order_key": "000105",
                "payout_id": "P-0005"
              }
            ],
            "claimed_cents": 18000,
            "deposits": [
              {
                "bank_id": "B-0006",
                "cents": 18000,
                "payout_ref": "P-0005",
                "posted_on": "2026-10-14"
              }
            ],
            "expected": [
              {
                "cents": 20000,
                "event_id": "EV-013",
                "order_key": "000105",
                "payout_id": "P-0005"
              },
              {
                "cents": -600,
                "event_id": "EV-014",
                "order_key": "000105",
                "payout_id": "P-0005"
              },
              {
                "cents": -1400,
                "event_id": "EV-015",
                "order_key": "000105",
                "payout_id": "P-0005"
              }
            ],
            "issued_on": "2026-10-12",
            "net_cents": 18000,
            "payout_id": "P-0005",
            "state": "CLEARED"
          },
          {
            "bank_cents": 0,
            "claimed": [
              {
                "cents": 6600,
                "event_id": "EV-016",
                "order_key": "000106",
                "payout_id": "P-0006"
              },
              {
                "cents": -198,
                "event_id": "EV-017",
                "order_key": "000106",
                "payout_id": "P-0006"
              }
            ],
            "claimed_cents": 6402,
            "deposits": [],
            "expected": [
              {
                "cents": 6600,
                "event_id": "EV-016",
                "order_key": "000106",
                "payout_id": "P-0006"
              },
              {
                "cents": -198,
                "event_id": "EV-017",
                "order_key": "000106",
                "payout_id": "P-0006"
              }
            ],
            "issued_on": "2026-10-28",
            "net_cents": 6402,
            "payout_id": "P-0006",
            "state": "PENDING_BANK"
          }
        ],
        "processor_bridge": {
          "cumulative_verified_cents": 86350,
          "ending_cents": 6402,
          "held_cents": 0,
          "net_activity_cents": 54402,
          "newly_verified_cents": 72100,
          "opening_cents": 24100,
          "pending_cents": 6402,
          "unissued_cents": 0
        },
        "unlinked_bank_rows": [
          {
            "bank_id": "B-0007",
            "cents": 6402,
            "payout_ref": "P-9999",
            "posted_on": "2026-10-30",
            "state": "HELD_UNKNOWN_REFERENCE"
          }
        ]
      }
    ],
    "fingerprint": "4ff33a68dadd9f4450f093460005bcf785076a3b789badf27d27740d7e21ec50",
    "generation": 2,
    "profile": "corrected",
    "source_sha256": {
      "bank.csv": {
        "records": 7,
        "sha256": "a2028a5000bb635a8ac83f9c419c156b2ee781d0070f2e71943ffbac17682e9b"
      },
      "claims-corrected.csv": {
        "records": 18,
        "sha256": "f24bc298097eccd3e5667fb44ff6e51b1aab069dc03532e192782e8b44d2bd35"
      },
      "orders.csv": {
        "records": 6,
        "sha256": "3152b021ca469c399537d5c01de1a5a5e7f3e430139c9dc8c08eda99a487f573"
      },
      "payouts.csv": {
        "records": 6,
        "sha256": "490a62de858ff4efcbf3d9e6c503775988fca1d0d9b968368d0493d9623007a3"
      },
      "processor.csv": {
        "records": 17,
        "sha256": "582c4735d5f289b913d30355db516028cf8d86433a5013b7a664a818f4c486c9"
      },
      "remittance.csv": {
        "records": 18,
        "sha256": "f24bc298097eccd3e5667fb44ff6e51b1aab069dc03532e192782e8b44d2bd35"
      }
    },
    "split_capture": [
      {
        "cents": 15000,
        "event_id": "EV-001",
        "order_key": "000101",
        "payout_id": "P-0001"
      },
      {
        "cents": 10000,
        "event_id": "EV-001",
        "order_key": "000101",
        "payout_id": "P-0002"
      }
    ]
  },
  "crash": {
    "after": {
      "closes": 2,
      "pointer": 1,
      "revisions": 1
    },
    "before": {
      "closes": 2,
      "pointer": 1,
      "revisions": 1
    },
    "before_commit_probe": {
      "generation": 2,
      "pending_closes": 2,
      "pending_mutations": 4
    },
    "exit_code": 73,
    "prior_file_preserved": true
  },
  "currency": "USD",
  "fictional": true,
  "independent_controls": {
    "bank_verified_cumulative_cents": 86350,
    "controls_checked": 4,
    "equal_total_payouts_held": [
      "P-0004",
      "P-0005"
    ],
    "orders_gross_cents": 101600
  },
  "monetary_unit": "integer cents",
  "recovery": {
    "after": {
      "closes": 4,
      "pointer": 2,
      "revisions": 2
    },
    "sqlite_mutations": 4
  },
  "replay": {
    "file_byte_identical": true,
    "sqlite_mutations": 0,
    "status": "unchanged"
  },
  "schema_version": 1,
  "sqlite_version": "3.53.1"
};
