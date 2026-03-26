using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace Contrack
{
    public class MovesDTO
    {
        public EncryptedData MovesId { get; set; } = new EncryptedData();
        public string MovesUuid { get; set; } = "";
        public string  MovesName {get; set;} = "";
        public int IconId { get; set; } = 0;
        public string InOut { get; set; } = "";
        public string FullEmptyNone { get; set; } = "";
        public bool DontShowPublic { get; set; } = false;
        public int CreatedBy { get; set; } = 0;
        public DateTime CreatedAt { get; set; } = DateTime.Now;
    }
}