using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace Contrack
{
    public class ContainerSide
    {
        public int SideNo { get; set; } = 0;
        public string SideName { get; set; } = "";
    }
    public class Tracking
    {
        public TrackingDTO Trackingmodel { get; set; } = new TrackingDTO();
        public Result Result { get; set; }
    }
    public class TrackingDamage
    {
        public ContainerSide Side { get; set; } = new ContainerSide();
        public TrackingDamageDTO Damage { get; set; } = new TrackingDamageDTO();
    }
}