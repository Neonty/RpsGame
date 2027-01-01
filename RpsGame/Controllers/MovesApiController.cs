using Microsoft.AspNetCore.Mvc;
using RpsGame.Models;

namespace RpsGame.Controllers;

[ApiController]
[Route("api/moves")]
public class MovesApiController : ControllerBase
{
    [HttpGet("random-name")]
    public ActionResult GetRandomName([FromQuery] string[]? exclude)
    {
        string name = MoveNameGenerator.Generate(exclude);
        return Ok(new { name });
    }
}