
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

            return View(museum);
        }
    }
}
