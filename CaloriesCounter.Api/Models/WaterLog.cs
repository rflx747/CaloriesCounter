using System;

namespace CaloriesCounter.Api.Models
{
    public class WaterLog
    {
        public int Id { get; set; }
        public int UserId { get; set; } 
        public int Milliliters { get; set; } 
        public DateTime ConsumedAt { get; set; } = DateTime.UtcNow;
    }
}