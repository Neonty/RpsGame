namespace RpsGame.Models;

public sealed record PendingRound(
    string RoundId,
    string ComputerMove,
    string Key,
    string Nonce,
    string MovesSignature,
    string Message,
    string Hmac
);

public sealed record CommitRequest(List<string>? Moves);

public sealed record CommitResponse(
    string RoundId,
    string Hmac,
    string Algorithm
);

public sealed record RevealRequest(
    string RoundId,
    string UserMove,
    List<string>? Moves
);

public sealed record RevealResponse(
    string UserMove,
    string ComputerMove,
    string Result,
    string Hmac,
    string Key,
    string Nonce,
    string Message,
    string Algorithm
);