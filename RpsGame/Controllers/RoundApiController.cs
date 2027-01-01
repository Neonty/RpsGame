using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc;
using RpsGame.Models;
using RpsGame.Services;

namespace RpsGame.Controllers;

[ApiController]
[Route("api/round")]
public class RoundApiController(RoundStore roundStore) : ControllerBase
{
    [HttpPost("commit")]
    public ActionResult<CommitResponse> Commit([FromBody] CommitRequest request)
    {
        var (isValid, error, moves) = MoveSetValidator.Validate(request.Moves);
        if (!isValid)
        {
            return BadRequest(new { error });
        }

        var round = roundStore.CreateRound(moves);
        return Ok(new CommitResponse(round.RoundId, round.Hmac, RoundStore.Algorithm));
    }

    [HttpPost("reveal")]
    public ActionResult<RevealResponse> Reveal([FromBody] RevealRequest request)
    {
        var (isValid, error, moves) = MoveSetValidator.Validate(request.Moves);
        if (!isValid)
        {
            return BadRequest(new { error });
        }

        if (GameRules.FindIndex(moves, request.UserMove) < 0)
        {
            return BadRequest(new { error = $"Unknown move: {request.UserMove}" });
        }

        var round = roundStore.TakeRound(request.RoundId);
        if (round is null)
        {
            return NotFound(new { error = "Round expired or already used. Start a new round." });
        }

        string currentSignature = MoveSetValidator.GetSignature(moves);
        if (!string.Equals(round.MovesSignature, currentSignature, StringComparison.Ordinal))
        {
            return Conflict(new { error = "Move set changed since commitment. Start a new round." });
        }

        GameOutcome outcome = GameRules.Evaluate(request.UserMove, round.ComputerMove, moves);

        return Ok(new RevealResponse(
            request.UserMove,
            round.ComputerMove,
            outcome.ToString().ToUpperInvariant(),
            round.Hmac,
            round.Key,
            round.Nonce,
            round.Message,
            RoundStore.Algorithm
        ));
    }
}

