namespace RpsGame.Models;

public sealed record BotAskRequest(string? Question, List<string>? Moves);

public sealed record BotAskResponse(string Answer);