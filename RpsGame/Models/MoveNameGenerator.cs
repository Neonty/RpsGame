using System.Security.Cryptography;

namespace RpsGame.Models;
public class MoveNameGenerator
{
    private static readonly string[] BaseNames =
    [
        "Osiris", "Fire", "Borg", "Hydra", "Vortex", "Phoenix",
        "Titan", "Ember", "Frost", "Quartz", "Nebula", "Kraken",
        "Aegis", "Zephyr", "Cipher", "Plasma", "Valkyrie", "Comet",
        "Onyx", "Sphinx", "Mirage", "Nova", "Cobalt", "Specter"
    ];

    private static readonly string[] Adjectives =
    [
        "Crimson", "Cobalt", "Iron", "Solar", "Lunar", "Shadow",
        "Azure", "Cyber", "Gilded", "Storm", "Silent", "Arcane"
    ];

    private static readonly string[] Nouns =
    [
        "Blade", "Golem", "Warden", "Pulse", "Serpent", "Core",
        "Drifter", "Forge", "Spire", "Sentinel", "Knight", "Echo"
    ];

    public static string Generate(IEnumerable<string>? existingMoves)
    {
        var taken = new HashSet<string>(
            existingMoves ?? [],
            StringComparer.OrdinalIgnoreCase
            );

        var available = BaseNames.Where(name => !taken.Contains(name)).ToList();
        if (available.Count > 0)
        {
            return available[RandomNumberGenerator.GetInt32(available.Count)];
        }

        for (int i = 0; i < 50; i++)
        {
            string combo = $"{Adjectives[RandomNumberGenerator.GetInt32(Adjectives.Length)]} {Nouns[RandomNumberGenerator.GetInt32(Nouns.Length)]}";
            if (!taken.Contains(combo))
            {
                return combo;
            }
        }

        return $"{Adjectives[RandomNumberGenerator.GetInt32(Adjectives.Length)]} {Nouns[RandomNumberGenerator.GetInt32(Nouns.Length)]} X";
    }
}
