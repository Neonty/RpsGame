using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using RpsGame.Models;

namespace RpsGame.Services;

public sealed class AiBotService(HttpClient httpClient, IConfiguration config)
{
    private const int MaxQuestionLength = 500;

    public async Task<string> AskAsync(string question, IReadOnlyList<string> moves, CancellationToken ct = default)
    {
        string trimmed = question.Trim();
        if (trimmed.Length == 0)
        {
            return "Please type a question first.";
        }

        if (trimmed.Length > MaxQuestionLength) 
        {
            trimmed = trimmed[..MaxQuestionLength];
        }

        string? apiKey = config["AiBot:ApiKey"];
        string endpoint = config["AiBot:Endpoint"] ?? "https://api.openai.com/v1/chat/completions";
        string model = config["AiBot:Model"] ?? "gpt-4o-mini";

        if (string.IsNullOrWhiteSpace(apiKey))
        {
            return "BOT OFFLINE: AiBot:ApiKey is not configured yet.";
        }

        string systemPrompt = BuildSystemPrompt(moves);

        var payload = new
        {
            model,
            temperature = 0.2,
            max_tokens = 250,
            messages = new[]
            {
                new { role = "system", content = systemPrompt },
                new { role = "user", content = trimmed }
            }
        };

        using var req = new HttpRequestMessage(HttpMethod.Post, endpoint);
        req.Headers.Authorization = new AuthenticationHeaderValue("Bearer", apiKey);
        req.Content = new StringContent(
            JsonSerializer.Serialize(payload),
            Encoding.UTF8,
            "application/json");

        try
        {
            using var res = await httpClient.SendAsync(req, ct);
            if (!res.IsSuccessStatusCode)
            {
                return $"BOT ERROR: Provider returned HTTP {(int)res.StatusCode}.";
            }

            using var doc = await JsonDocument.ParseAsync(await res.Content.ReadAsStreamAsync(ct), cancellationToken: ct);
            string? answer = doc.RootElement
                .GetProperty("choices")[0]
                .GetProperty("message")
                .GetProperty("content")
                .GetString();

            return string.IsNullOrWhiteSpace(answer)
                ? "I didn't get a reply. Try asking again."
                : answer.Trim();
        }
        catch (TaskCanceledException)
        {
            return "BOT TIMEOUT: Please try again.";
        }
        catch
        {
            return "BOT OFFLINE: Could not reach the AI provider.";
        }
    }

    private static string BuildSystemPrompt(IReadOnlyList<string> moves)
    {
        var sb = new StringBuilder();
        int n = moves.Count;
        int k = (n - 1) / 2;

        sb.AppendLine("You are the helpful in-game assistant for a nontransitive Rock-Paper-Scissors web game.");
        sb.AppendLine("Answer concisely in plain text (no markdown tables or code blocks) using ONLY the exact rules below.");
        sb.AppendLine($"Current ordered moves (N={n}, K={k}): {string.Join(", ", moves)}");
        sb.AppendLine("Each move beats the previous K moves in the circle and loses to the next K moves.");
        sb.AppendLine("Exact rules:");

        foreach (string move in moves)
        {
            var beats = GameRules.GetBeats(move, moves);
            var losesTo = GameRules.GetLosesTo(move, moves);
            sb.AppendLine($"- {move}: beats [{string.Join(", ", beats)}]; loses to [{string.Join(", ", losesTo)}]; draws [{move}].");
        }

        sb.AppendLine("Strategy note: Against a fair, uniformly random opponent (verified with HMAC-SHA256), every move has an equal probability of winning, losing, or drawing (each win/loss set has size K). The best possible strategy is to choose uniformly at random so no opponent can exploit a pattern.");
        return sb.ToString();
    }
}