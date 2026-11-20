using System.Web.Mvc;
using KyusiMuseo.Models;

namespace KyusiMuseo.Controllers
{
    public class HomeController : Controller
    {
        public ActionResult Index()
        {
            var model = new HomeViewModel
            {
                Museums = MuseumCatalog.GetMuseums()
            };

            return View(model);
        }

        public ActionResult About()
        {
            ViewBag.Title = "About Us";
            return View();
        }

        public ActionResult Services()
        {
            ViewBag.Title = "Services";
            return View();
        }

        public ActionResult Biography()
        {
            ViewBag.Title = "Biography";
            return View();
        }

        public ActionResult Bibliography()
        {
            return RedirectToAction("Biography");
        }

        public ActionResult Contacts()
        {
            ViewBag.Title = "Contacts";
            return View();
        }
    }
}

