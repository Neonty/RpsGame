namespace RpsGame.Models;
public class GameRules
{
    public static GameOutcome Evaluate(string userMove, string computerMove, IReadOnlyList<string> moves)
    {
        int userIndex = FindIndex(moves, userMove);
        int computerIndex = FindIndex(moves, computerMove);

        if (userIndex < 0)
        {
            throw new ArgumentException($"Unknown move: {userMove}", nameof(userMove));
        }

        if (computerIndex < 0)
        {
            throw new ArgumentException($"Unknown move: {computerMove}", nameof(computerMove));
        }

        int n = moves.Count;
        int k = (n - 1) / 2;
        int diff = (userIndex - computerIndex + n) % n;

        if (diff == 0)
        {
            return GameOutcome.Draw;
        }

        return diff <= k ? GameOutcome.Win : GameOutcome.Lose;
    }

    public static List<string> GetBeats(string move, IReadOnlyList<string> moves)
    {
        int index = FindIndex(moves, move);
        if (index < 0)
        {
            return [];
        }

        int n = moves.Count;
        int k = (n - 1) / 2;
        var result = new List<string>(k);

        for (int i = 1; i <= k; i++)
        {
            result.Add(moves[(index - i + n) % n]);
        }

        return result;
    }

    public static List<string> GetLosesTo(string move, IReadOnlyList<string> moves)
    {
        int index = FindIndex(moves, move);
        if (index < 0)
        {
            return [];
        }

        int n = moves.Count;
        int k = (n - 1) / 2;
        var result = new List<string>(k);

        for (int i = 1; i <= k; i++)
        {
            result.Add(moves[(index + i) % n]);
        }

        return result;
    }
    public static int FindIndex(IReadOnlyList<string> moves, string move)
    {
        for (int i = 0; i < moves.Count; i++)
        {
            if (string.Equals(moves[i], move, StringComparison.OrdinalIgnoreCase))
            {
                return i;
            }
        }

        return -1;
    }
}
