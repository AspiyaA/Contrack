using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using System.Web.UI.WebControls;

namespace Contrack
{
    public class TrackingDTO
    {
        public EncryptedData TrackingId { get; set; } = new EncryptedData();
        public string TrackingUuid { get; set; } = "";
        public MovesDTO Moves { get; set; } = new MovesDTO();
        public int LocationDetailId { get; set; } = 0;
        public DateTime RecordDateTime { get; set; } = DateTime.Now;
        public MovesDTO NextMoves { get; set; } = new MovesDTO();
        public int NextLocationDetailId { get; set; } = 0;
        public DateTime NextDateTime { get; set; } = DateTime.Now;
        public bool IsDamaged { get; set; } = false;
        public int NoOfDamages { get; set; } = 0;
        public DateTime CreatedAt { get; set; } = DateTime.Now;
        public int CreatedBy { get; set; } = 0;
        public ContainerDTO Container { get; set; } = new ContainerDTO();
        public ContainerBookingSummaryDTO ContainerBooking { get; set; } = new ContainerBookingSummaryDTO();
        public List<TrackingDamageDTO> TrackingDamages { get; set; } = new List<TrackingDamageDTO>();
    }
    public class TrackingDamageDTO
    {
        public EncryptedData TrackingdDamageId { get; set; } = new EncryptedData();
        public string TrackingDamageUuid { get; set; } = "";
        public int DamageSide { get; set; } = 0;
        public int DamageType { get; set; } = 0;
        public int PositionX { get; set; } = 0;
        public int PositionY  { get; set; } = 0;
        public string Comments { get; set; } = "";
        public DateTime CreatedAt { get; set; } = DateTime.Now;
        public int CreatedBy { get; set; } = 0;
    }
}