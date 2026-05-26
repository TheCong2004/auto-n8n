my-flowise-omniroute-project/          # Root project
├── .env
├── .env.example
├── docker-compose.yml
├── README.md
├── .gitignore

├── flows/                             # ★ Nơi lưu flows dưới dạng JSON (exported)
│   ├── production/
│   │   ├── 01-rag-customer-support.json
│   │   ├── 02-coding-agent.json
│   │   ├── 03-research-agent.json
│   │   └── 04-multi-model-router.json
│   ├── development/
│   │   ├── test-agent-v1.json
│   │   └── experiment-rag.json
│   ├── backup/                        # Backup tự động (date)
│   │   └── 2026-05-24/
│   └── templates/                     # Template tái sử dụng
│       ├── basic-chat.json
│       ├── rag-template.json
│       └── agent-with-tools.json

├── .flowise/                          # Thư mục mặc định của Flowise (quan trọng)
│   ├── database.sqlite                # Database chính (flows, credentials, chat history...)
│   ├── storage/                       # Files upload (documents, images, audio...)
│   │   ├── documents/
│   │   ├── uploads/
│   │   └── vectorstore/
│   ├── logs/
│   └── custom/                        # Custom nodes (nếu có)

├── config/
│   ├── omniroute/
│   │   ├── providers.json
│   │   ├── routing.json
│   │   └── settings.json
│   └── flowise/
│       └── custom-nodes/              # Custom nodes cho Flowise

├── custom-nodes/                      # Nơi phát triển custom nodes
│   ├── package.json
│   └── nodes/
│       ├── OmniRouteTool/
│       ├── AdvancedRouter/
│       └── MCPConnector/

├── scripts/
│   ├── export-flows.sh                # Script export tất cả flows ra JSON
│   ├── import-flows.sh
│   ├── backup.sh
│   └── restart.sh

├── logs/                              # Log tổng hợp
└── docs/
    └── architecture.md