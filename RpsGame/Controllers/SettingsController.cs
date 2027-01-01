using Microsoft.AspNetCore.Mvc;

namespace RpsGame.Controllers
{
    public class SettingsController : Controller
    {
        public IActionResult Index()
        {
            return View();
        }
    }
}
