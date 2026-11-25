
using System.Linq;
using System.Web.Mvc;
using KyusiMuseo.Models;

namespace KyusiMuseo.Controllers
{
    public class MuseumsController : Controller
    {
        // Museum routes are grouped by exhibit. All pages load their shared
        // museum metadata through GetMuseum, avoiding duplicated lookup logic.

        // Quezon Memorial Shrine and its two exhibition rooms.
        public ActionResult QuezonMemorialShrine()
        {
            return GetMuseum("quezon-memorial-shrine", "QuezonMemorialShrine");
        }

        public ActionResult QuezonMemorialRoom1()
        {
            return GetMuseum("quezon-memorial-shrine", "QuezonMemorialRoom1");
        }

        public ActionResult QuezonMemorialRoom2()
        {
            return GetMuseum("quezon-memorial-shrine", "QuezonMemorialRoom2");
        }

        // Quezon Heritage House main page and floor-specific exhibits.
        public ActionResult HeritageHouse()
        {
            return GetMuseum("tahanan-ni-manuel-l-quezon", "HeritageHouse");
        }

        public ActionResult UpperFloor()
        {
            return GetMuseum("tahanan-ni-manuel-l-quezon", "UpperFloor");
        }

        public ActionResult LowerFloor()
        {
            return GetMuseum("tahanan-ni-manuel-l-quezon", "LowerFloor");
        }

        // Keep old main-page URLs working, including the selected gallery floor.
        public ActionResult TahananNiManuelLQuezon(string floor = null)
        {
            return RedirectToAction("HeritageHouse", new { floor = floor });
        }

        // Keep the original combined floor URL working.
        public ActionResult QuezonHeritageHouseDetails(string floor = "upper")
        {
            var action = (floor ?? "upper").ToLowerInvariant() == "lower"
                ? "LowerFloor"
                : "UpperFloor";

            return RedirectToAction(action);
        }

        // Keep links from the earlier split-file package working too.
        public ActionResult QuezonHeritageUpperFloor()
        {
            return RedirectToAction("UpperFloor");
        }

        public ActionResult QuezonHeritageLowerFloor()
        {
            return RedirectToAction("LowerFloor");
        }

        // Other museum exhibitions.
        public ActionResult PresidentialCarMuseum()
        {
            return GetMuseum("presidential-car-museum", "PresidentialCarMuseum");
        }

        public ActionResult BahayModernismo()
        {
            return GetMuseum("bahay-modernismo", "BahayModernismo");
        }

        public ActionResult TandangSoraWomensMuseum()
        {
            return GetMuseum("tandang-sora-womens-museum", "TandangSoraWomensMuseum");
        }

        public ActionResult TandangSoraGroundFloor()
        {
            return GetMuseum("tandang-sora-womens-museum", "TandangSoraGroundFloor");
        }

        public ActionResult TandangSoraSecondFloor()
        {
            return GetMuseum("tandang-sora-womens-museum", "TandangSoraSecondFloor");
        }

        // Return HTTP 404 for unknown catalog slugs instead of a broken view.
        private ActionResult GetMuseum(string slug, string viewName)
        {
            var museum = MuseumCatalog.GetMuseums()
                .FirstOrDefault(m => m.Slug == slug);

            if (museum == null)
            {
                return HttpNotFound();
            }

            return View(viewName, museum);
        }
    }
}
