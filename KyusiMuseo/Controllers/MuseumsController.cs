
using System.Linq;
using System.Web.Mvc;
using KyusiMuseo.Models;

namespace KyusiMuseo.Controllers
{
    public class MuseumsController : Controller
    {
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

        public ActionResult TahananNiManuelLQuezon()
        {
            return GetMuseum(
                "tahanan-ni-manuel-l-quezon",
                "TahananNiManuelLQuezon"
            );
        }
        public ActionResult QuezonHeritageHouseDetails()
        {
            return GetMuseum(
                "tahanan-ni-manuel-l-quezon",
                "QuezonHeritageHouseDetails"
            );
        }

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
