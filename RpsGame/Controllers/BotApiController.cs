using Microsoft.AspNetCore.Mvc;
using RpsGame.Models;
using RpsGame.Services;

namespace RpsGame.Controllers;

[ApiController]
[Route("api/bot")]
public class BotApiController(AiBotService BotService) : Controller
{
    [HttpPost("ask")]
    public async Task<ActionResult<BotAskResponse>> Ask([FromBody] BotAskRequest request, CancellationToken ct)
    {
        var (isValid, error, moves) = MoveSetValidator.Validate(request.Moves);
        if (!isValid)
        {
            return BadRequest(new { error });
        }

        if (string.IsNullOrWhiteSpace(request.Question))
        {
            return BadRequest(new {error = "Question cannot be empty." });
        }

        string answer = await BotService.AskAsync(request.Question, moves, ct);
        return Ok(new BotAskResponse(answer));
    }
}
