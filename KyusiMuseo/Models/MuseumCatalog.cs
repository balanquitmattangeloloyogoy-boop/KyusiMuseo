using System.Collections.Generic;

namespace KyusiMuseo.Models
{
    /// <summary>
    /// Provides the museum information used by the homepage and museum pages.
    /// </summary>
    public static class MuseumCatalog
    {
        /// <summary>
        /// Returns the museum entries displayed by the website.
        /// </summary>
        public static List<Museum> GetMuseums()
        {
            return new List<Museum>
            {
                new Museum
                {
                    Slug = "quezon-memorial-shrine",
                    Name = "Quezon Memorial Shrine / Museo ni Manuel L. Quezon",
                    Category = "HISTORICAL LANDMARK",
                    Location = "Quezon Memorial Circle",
                    Description = "Discover the history and legacy of Manuel L. Quezon.",
                    ImageUrl = "/Content/images/Memorial.jpg"
                },
                new Museum
                {
                    Slug = "tahanan-ni-manuel-l-quezon",
                    Name = "Tahanan ni Manuel L. Quezon",
                    Category = "HERITAGE HOUSE",
                    Location = "Quezon Memorial Circle",
                    Description = "Explore a reconstructed family home connected to the life of Manuel L. Quezon.",
                    ImageUrl = "/Content/images/circle.jpg"
                },
                new Museum
                {
                    Slug = "presidential-car-museum",
                    Name = "Presidential Car Museum",
                    Category = "EXECUTIVE COLLECTION",
                    Location = "Quezon Memorial Circle",
                    Description = "Discover historical vehicles associated with Philippine presidents.",
                    ImageUrl = "/Content/images/CAr.jpg"
                },
                new Museum
                {
                    Slug = "bahay-modernismo",
                    Name = "Bahay Modernismo",
                    Category = "ARCHITECTURE",
                    Location = "Quezon City",
                    Description = "Explore a heritage space connected to architecture and design.",
                    ImageUrl = "/Content/images/modernismo.jpg"
                },
                new Museum
                {
                    Slug = "tandang-sora-womens-museum",
                    Name = "Tandang Sora Women's Museum",
                    Category = "WOMEN'S HISTORY",
                    Location = "Quezon City",
                    Description = "Discover stories about women's contributions to Philippine history.",
                    ImageUrl = "/Content/images/tandang.jpg"
                }
            };
        }
    }
}
