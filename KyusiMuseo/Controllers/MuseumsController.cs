
using System.Linq;
using System.Web.Mvc;
using KyusiMuseo.Models;

namespace KyusiMuseo.Controllers
{
    public class MuseumsController : Controller
    {
        public ActionResult Details(string id)
        {
            var museum = MuseumCatalog.GetMuseums()
                .FirstOrDefault(m => m.Slug == id);

            if (museum == null)
            {
                return HttpNotFound();
            }

            switch (museum.Slug)
            {
                case "quezon-memorial-shrine": return View("QuezonMemorialShrine", museum);
                case "tahanan-ni-manuel-l-quezon": return View("TahananNiManuelLQuezon", museum);
                case "presidential-car-museum": return View("PresidentialCarMuseum", museum);
                case "bahay-modernismo": return View("BahayModernismo", museum);
                case "tandang-sora-womens-museum": return View("TandangSoraWomensMuseum", museum);
                default: return HttpNotFound();
            }
        }
    }
}
