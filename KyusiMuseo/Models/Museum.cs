namespace KyusiMuseo.Models
{
    /// <summary>
    /// Holds the information displayed for one museum in the website.
    /// </summary>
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
