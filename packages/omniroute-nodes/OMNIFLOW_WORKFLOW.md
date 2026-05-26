# OmniFlow Integration Workflow

Tai lieu nay mo ta workflow dung OmniRoute logic trong Flowise qua custom nodes.

## Muc tieu

OmniFlow dua cac phan loi cua OmniRoute vao Flowise:

- `OmniRouteLLM`: chat model chinh, goi OmniRoute `/v1/chat/completions`.
- `OmniRouteRouter`: chon model theo `priority`, `round-robin`, `cost-optimized`, `auto`, `combo`.
- `OmniRouteMCP`: tu discovery va tao tool tu OmniRoute MCP endpoint.
- `OmniRouteGuard`: chan PII, prompt injection, unsafe content truoc khi request vao LLM.

## Environment

Thiet lap truoc khi chay Flowise:

```powershell
$env:OMNIROUTE_BASE_URL="http://localhost:20128/v1"
$env:OMNIROUTE_API_KEY="your-omniroute-key"
$env:FLOWISE_CUSTOM_NODES_PATH="D:\auto-toll-n8n\Flowise\packages\omniroute-nodes\dist"
```

Hoac dung script:

```powershell
.\start-flowise.ps1
```

Script se build `custom-nodes`, set `FLOWISE_CUSTOM_NODES_PATH`, copy node/credential vao Flowise dist fallback, roi start Flowise.

## Workflow Chuan Trong Flowise

1. Them credential `OmniRoute API`.
2. Keo `OmniRoute Guard` vao input moderation.
3. Keo `OmniRoute MCP` vao phan Tools neu agent can dung tool dong.
4. Keo `OmniRoute LLM` lam Chat Model.
5. Trong `OmniRoute LLM`, chon:
   - `Model Name`: `auto`, `auto/coding`, `gpt-4o`, `claude-3-5-sonnet`, hoac model cu the.
   - `Routing Strategy`: thuong dung `auto`; dung `cost-optimized` khi can tiet kiem chi phi.
   - `Candidate Models`: de trong neu muon dung default pool, hoac nhap JSON rieng.
   - `Enable Fallback`: bat.
   - `Compression`: dung `rtk+caveman` cho prompt dai hoac workflow coding.

## Candidate Models Vi Du

```json
[
  {
    "model": "gpt-4o",
    "provider": "openai",
    "priority": 10,
    "weight": 2,
    "inputCostPer1M": 2.5,
    "outputCostPer1M": 10,
    "avgLatencyMs": 1300,
    "contextWindow": 128000,
    "capabilities": ["general", "vision", "tool-use", "coding"]
  },
  {
    "model": "claude-3-5-sonnet",
    "provider": "anthropic",
    "priority": 20,
    "weight": 2,
    "inputCostPer1M": 3,
    "outputCostPer1M": 15,
    "avgLatencyMs": 1500,
    "contextWindow": 200000,
    "capabilities": ["general", "coding", "long-context", "tool-use"]
  },
  {
    "model": "gpt-4o-mini",
    "provider": "openai",
    "priority": 30,
    "weight": 5,
    "inputCostPer1M": 0.15,
    "outputCostPer1M": 0.6,
    "avgLatencyMs": 650,
    "contextWindow": 128000,
    "capabilities": ["general", "tool-use", "fast"]
  }
]
```

## Logic Chay Request

Luon runtime:

```text
User Input
  -> OmniRouteGuard.checkForViolations()
  -> Agent / Chain
  -> OmniRouteMCP tools discovery neu agent can tools
  -> OmniRouteLLM._generate()
  -> routingEngine.selectRoute()
  -> optional RTK+Caveman compression metadata
  -> POST /v1/chat/completions
  -> neu loi: recordFailure + circuit breaker + fallback model
  -> tra AIMessage ve Flowise
```

## Khi Nao Dung OmniRouteRouter Rieng

`OmniRouteRouter` huu ich khi muon debug hoac hien thi quyet dinh route truoc khi goi LLM. Node nay tra ve object:

```json
{
  "selectedModel": "claude-3-5-sonnet",
  "fallbackModels": ["gpt-4o", "gpt-4o-mini"],
  "strategy": "auto",
  "reason": "Selected \"claude-3-5-sonnet\" using auto strategy"
}
```

Trong workflow don gian, chi can dung `OmniRouteLLM` vi no da goi routing engine noi bo.

## MCP Tool Discovery

`OmniRouteMCP` thu discovery theo thu tu:

1. `POST /v1/mcp` voi JSON-RPC method `tools/list`
2. fallback `GET /v1/mcp/tools`

Khi agent goi tool, node gui:

```json
{
  "jsonrpc": "2.0",
  "method": "tools/call",
  "params": {
    "name": "tool_name",
    "arguments": {}
  }
}
```

## Guardrails

`OmniRouteGuard` hien xu ly local, nhanh va khong gui input ra ngoai:

- Email, phone, credit card, API key.
- Prompt injection pho bien: ignore previous instructions, reveal system prompt, jailbreak.
- Unsafe content co ban: credential theft, malware keywords.
- Custom deny list theo tung dong.

Neu bat `Redact PII Instead Of Blocking`, PII se duoc thay bang marker nhu `[REDACTED_EMAIL]`.

## Build Check

```powershell
cd D:\auto-toll-n8n\Flowise
npx pnpm@10 --filter @flowiseai/omniroute-nodes typecheck
```

Build:

```powershell
npx pnpm@10 --filter @flowiseai/omniroute-nodes build
```


Flowise UI
  -> user kéo node OmniRoute vào canvas
  -> Flowise backend load node từ packages/omniroute-nodes/dist
  -> khi chat chạy:
       OmniRouteGuard kiểm tra input
       Agent/Chain gọi OmniRouteLLM
       OmniRouteLLM chọn model bằng routingEngine
       OmniRouteLLM gọi OmniRoute backend /v1/chat/completions
       nếu agent cần tool: OmniRouteMCP gọi /v1/mcp
  -> kết quả trả về Flowise UI
