using System.Collections.Generic;

namespace KyusiMuseo.Models
{
    /// <summary>
    /// Supplies the museum collection displayed on the homepage.
    /// </summary>
    public class HomeViewModel
    {
        public List<Museum> Museums { get; set; }
    }
}
