using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace KyusiMuseo.Models
{
    public static class MuseumCatalog
    {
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
                    ImageUrl = "https://commons.wikimedia.org/wiki/Special:FilePath/Quezon%20Memorial%20Circle%20-%20Quezon%20Memorial%20Shrine.jpg?width=1200"
                },
                new Museum
                {
                    Slug = "tahanan-ni-manuel-l-quezon",
                    Name = "Tahanan ni Manuel L. Quezon",
                    Category = "HERITAGE HOUSE",
                    Location = "Quezon Memorial Circle",
                    Description = "Explore a reconstructed family home connected to the life of Manuel L. Quezon.",
                    ImageUrl = "https://commons.wikimedia.org/wiki/Special:FilePath/0324jfQuezon%20Heritage%20House%20Memorial%20Circlefvf%2021.jpg?width=1200"
                },
                new Museum
                {
                    Slug = "presidential-car-museum",
                    Name = "Presidential Car Museum",
                    Category = "EXECUTIVE COLLECTION",
                    Location = "Quezon Memorial Circle",
                    Description = "Discover historical vehicles associated with Philippine presidents.",
                    ImageUrl = "https://commons.wikimedia.org/wiki/Special:FilePath/Presidential%20Car%20Museum%2C%20Diliman%2C%20Quezon%20City.jpg?width=1200"
                },
                new Museum
                {
                    Slug = "bahay-modernismo",
                    Name = "Bahay Modernismo",
                    Category = "ARCHITECTURE",
                    Location = "Quezon City",
                    Description = "Explore a heritage space connected to architecture and design.",
                    ImageUrl = "https://commons.wikimedia.org/wiki/Special:FilePath/Quezon%20Memorial%20Circle%20Balay%20Modernismo.jpg?width=1200"
                },
                new Museum
                {
                    Slug = "tandang-sora-womens-museum",
                    Name = "Tandang Sora Women's Museum",
                    Category = "WOMEN'S HISTORY",
                    Location = "Quezon City",
                    Description = "Discover stories about women's contributions to Philippine history.",
                    ImageUrl = "https://commons.wikimedia.org/wiki/Special:FilePath/Tandang%20Sora%20Women's%20Museum%20(front)%2C%20Q.C.%2C%20Mar%202025.jpg?width=1200"
                }
            };
        }
    }
}
