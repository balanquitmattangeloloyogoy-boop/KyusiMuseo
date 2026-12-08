using System.Web.Mvc;

namespace KyusiMuseo
{
    public class FilterConfig
    {
        public static void RegisterGlobalFilters(GlobalFilterCollection filters)
        {
            // Use MVC's standard error handler for unhandled controller errors.
            filters.Add(new HandleErrorAttribute());
        }
    }
}
