using System.Web.Mvc;
using System.Web.Routing;

namespace KyusiMuseo
{
    public class RouteConfig
    {
        public static void RegisterRoutes(RouteCollection routes)
        {
            // Ignore requests for ASP.NET's internal resource handlers.
            routes.IgnoreRoute("{resource}.axd/{*pathInfo}");

            // Route requests using /{controller}/{action}/{id}.
            // Visiting the site root opens Home/Index by default.
            routes.MapRoute(
                name: "Default",
                url: "{controller}/{action}/{id}",
                defaults: new
                {
                    controller = "Home",
                    action = "Index",
                    id = UrlParameter.Optional
                }
            );
        }
    }
}
