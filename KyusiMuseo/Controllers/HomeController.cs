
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
            ViewBag.Message = "Information about Kyusi Museo will be added soon.";
            return View("ComingSoon");
        }

        public ActionResult Bibliography()
        {
            ViewBag.Title = "Bibliography";
            ViewBag.Message = "Verified research sources will be added here.";
            return View("ComingSoon");
        }

        public ActionResult Contacts()
        {
            ViewBag.Title = "Contacts";
            ViewBag.Message = "Official contact information will be added here.";
            return View("ComingSoon");
        }
    }
}
