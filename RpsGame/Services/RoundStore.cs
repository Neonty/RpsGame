using System.Security.Cryptography;
using System.Text;
using Microsoft.Extensions.Caching.Memory;
using RpsGame.Models;

namespace RpsGame.Services;

public sealed class RoundStore(IMemoryCache cache)
{
    public const string Algorithm = "HMAC-SHA256";
    private static readonly TimeSpan RoundTtl = TimeSpan.FromMinutes(30);

    public PendingRound CreateRound(IReadOnlyList<string> moves)
    {
        string roundId = Guid.NewGuid().ToString("N");
        string computerMove = moves[RandomNumberGenerator.GetInt32(moves.Count)];
        string key = Convert.ToHexStringLower(RandomNumberGenerator.GetBytes(32));
        string nonce = Convert.ToHexStringLower(RandomNumberGenerator.GetBytes(8));
        string signature = MoveSetValidator.GetSignature(moves);

        string message = $"nonce={nonce};move={computerMove};moves:{signature}";
        string hmac = ComputeHmacSha256Hex(key, message);

        var round = new PendingRound(roundId, computerMove, key, nonce, signature, message, hmac);
        cache.Set(CacheKey(roundId), round, RoundTtl);
        return round;
    }

    public PendingRound? TakeRound(string roundId)
    {
        if (string.IsNullOrWhiteSpace(roundId))
        {
            return null;
        }

        string key = CacheKey(roundId);
        if (!cache.TryGetValue(key, out PendingRound? round))
        {
            return null;
        }

        cache.Remove(key);
        return round;
    }
    
    public static string ComputeHmacSha256Hex(string key, string message)
    {
        byte[] keyBytes = Encoding.UTF8.GetBytes(key);
        byte[] messageBytes = Encoding.UTF8.GetBytes(message);
        byte[] hash = HMACSHA256.HashData(keyBytes, messageBytes);
        return Convert.ToHexStringLower(hash);
    }

    private static string CacheKey(string roundId) => $"round:{roundId}";
}

