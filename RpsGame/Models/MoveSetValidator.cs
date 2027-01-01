namespace RpsGame.Models;
public static class MoveSetValidator
{
    public const int MaxMoveNameLength = 24;

    public static readonly string[] DefaultMoves = ["Rock", "Paper", "Scissors"];

    public static (bool isValid, string? Error, List<string> Normalized) Validate(IEnumerable<string>? rawMoves)
    {
        if (rawMoves is null)
        {
            return (false, "Moves list is required.", []);
        }

        var normalized = rawMoves
            .Select(m => (m ?? string.Empty).Trim())
            .ToList();

        if (normalized.Count < 3)
        {
            return (false, "At least 3 moves are required.", []);
        }

        if (normalized.Count % 2 == 0)
        {
            return (false, "An odd number of moves is required.", []);
        }

        if (normalized.Any(string.IsNullOrEmpty))
        {
            return (false, "Moves cannot be empty.", []);
        }

        if (normalized.Any(m => m.Length > MaxMoveNameLength))
        {
            return (false, $"Moves cannot be longer than {MaxMoveNameLength} characters.", []);
        }

        var unique = new HashSet<string>(normalized, StringComparer.OrdinalIgnoreCase);
        if (unique.Count != normalized.Count)
        {
            return (false, "Moves must be unique.", []);
        }

        return (true, null, normalized);
    }

    public static string GetSignature(IReadOnlyList<string> moves)
        => string.Join('|', moves);
}