using System.Web.Mvc;
using KyusiMuseo.Models;

namespace KyusiMuseo.Controllers
{
    /// <summary>
    /// Handles the homepage and general informational pages.
    /// </summary>
    public class HomeController : Controller
    {
        // Load the museum catalog and pass it to the homepage view.
        public ActionResult Index()
        {
            var model = new HomeViewModel
            {
                Museums = MuseumCatalog.GetMuseums()
            };

            return View(model);
        }

        // Display the About Us page.
        public ActionResult About()
        {
            ViewBag.Title = "About Us";
            return View();
        }

        // Display the Services page.
        public ActionResult Services()
        {
            ViewBag.Title = "Services";
            return View();
        }

        // Display the biography and bibliography content page.
        public ActionResult Biography()
        {
            ViewBag.Title = "Biography";
            return View();
        }

        // Keep the old Bibliography route working by redirecting to Biography.
        public ActionResult Bibliography()
        {
            return RedirectToAction("Biography");
        }

        // Display the contact information page.
        public ActionResult Contacts()
        {
            ViewBag.Title = "Contacts";
            return View();
        }
    }
}
