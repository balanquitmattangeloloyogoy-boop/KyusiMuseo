using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace KyusiMuseo.Models
{
    public class Museum
    {
        public string Slug { get; set; }
        public string Name { get; set; }
        public string Category { get; set; }
        public string Location { get; set; }
        public string Description { get; set; }
        public string ImageUrl { get; set; }
    }
}