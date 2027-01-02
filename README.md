# RpsGame (Nontransitive Rock-Paper-Scissors + AI Help Bot)

ASP.NET Core MVC (.NET 10) single-player web game styled after classic Game Boy Pokémon battles, featuring a robot opponent, customizable odd move sets, provably fair HMAC-SHA256 verification, and an AI Help Bot.

## Features
- Default **Rock / Paper / Scissors** with no login or registration required
- Separate **`/Settings`** page supporting any odd number of moves (`>= 3`)
- Random curated names for newly added moves (e.g., *Osiris*, *Fire*, *Borg*)
- Drag-and-drop move reordering (**SortableJS**) that dynamically defines nontransitive rules (`k = (n - 1) / 2`)
- **HMAC-SHA256** commit/reveal fairness proof with in-browser Web Crypto verification
- **AI Help Bot** answering natural-language rule and strategy questions based on the active move set

## Run Locally
```powershell
dotnet user-secrets set "AiBot:ApiKey" "YOUR_GEMINI_API_KEY" --project RpsGame
dotnet user-secrets set "AiBot:Endpoint" "[https://generativelanguage.googleapis.com/v1beta/openai/chat/completions](https://generativelanguage.googleapis.com/v1beta/openai/chat/completions)" --project RpsGame
dotnet user-secrets set "AiBot:Model" "gemini-3.5-flash-lite" --project RpsGame
dotnet run --project RpsGame
