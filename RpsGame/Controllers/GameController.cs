using Microsoft.AspNetCore.Mvc;

namespace RpsGame.Controllers;
public class GameController : Controller
{
    public IActionResult Index()
    {
        return View();
    }
}
